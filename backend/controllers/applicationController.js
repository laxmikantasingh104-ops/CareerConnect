import path from "node:path";
import { randomUUID } from "node:crypto";
import yauzl from "yauzl";

import mongoose from "mongoose";
import Application from "../models/Application.js";
import Job from "../models/Job.js";

import {
  getSupabase,
  getResumeBucket,
} from "../config/supabase.js";

// Supported resume formats and their expected MIME types.
const allowedResumeTypes = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// Maximum uncompressed DOCX archive size accepted.
const MAX_DOCX_UNCOMPRESSED_SIZE = 25 * 1024 * 1024;
const MAX_DOCX_ENTRIES = 2000;

// Check whether a DOCX file is a valid ZIP-based Word document.
const validateDocx = (buffer) =>
  new Promise((resolve, reject) => {
    yauzl.fromBuffer(
      buffer,
      {
        lazyEntries: true,
        autoClose: true,
        validateEntrySizes: true,
        strictFileNames: true,
      },
      (error, zipfile) => {
        if (error || !zipfile) {
          return reject(new Error("Invalid DOCX archive."));
        }

        let entryCount = 0;
        let totalUncompressedSize = 0;
        let hasContentTypes = false;
        let hasWordDocument = false;
        let settled = false;

        const fail = (message) => {
          if (settled) return;
          settled = true;

          try {
            zipfile.close();
          } catch {
            // The ZIP file may already be closed.
          }

          reject(new Error(message));
        };

        zipfile.on("error", () => {
          fail("Invalid DOCX archive.");
        });

        zipfile.on("entry", (entry) => {
          if (settled) return;

          entryCount += 1;
          totalUncompressedSize += entry.uncompressedSize;

          if (
            entryCount > MAX_DOCX_ENTRIES ||
            totalUncompressedSize > MAX_DOCX_UNCOMPRESSED_SIZE
          ) {
            return fail("DOCX archive exceeds allowed limits.");
          }

          if (entry.fileName === "[Content_Types].xml") {
            hasContentTypes = true;
          }

          if (entry.fileName === "word/document.xml") {
            hasWordDocument = true;
          }

          zipfile.readEntry();
        });

        zipfile.on("end", () => {
          if (settled) return;
          settled = true;

          if (!hasContentTypes || !hasWordDocument) {
            return reject(
              new Error("The uploaded file is not a valid Word document.")
            );
          }

          resolve(true);
        });

        zipfile.readEntry();
      }
    );
  });

// Validate actual file contents, not just the supplied filename and MIME type.
const validateResumeContent = async (file) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const expectedMimeType = allowedResumeTypes[extension];

  if (!expectedMimeType || file.mimetype !== expectedMimeType) {
    throw new Error("Only valid PDF, DOC and DOCX resumes are allowed.");
  }

  const buffer = file.buffer;

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error("The uploaded resume is empty or invalid.");
  }

  if (extension === ".pdf") {
    const header = buffer.subarray(0, 1024);

    if (header.indexOf(Buffer.from("%PDF-")) === -1) {
      throw new Error("The uploaded file is not a valid PDF.");
    }
  }

  if (extension === ".doc") {
    const expectedSignature = Buffer.from([
      0xd0, 0xcf, 0x11, 0xe0,
      0xa1, 0xb1, 0x1a, 0xe1,
    ]);

    if (
      buffer.length < expectedSignature.length ||
      !buffer.subarray(0, 8).equals(expectedSignature)
    ) {
      throw new Error("The uploaded file is not a valid DOC document.");
    }
  }

  if (extension === ".docx") {
    await validateDocx(buffer);
  }

  return {
    extension,
    mimeType: expectedMimeType,
  };
};

// Sanitize the original filename before using it in download headers.
const getSafeOriginalName = (originalName) => {
  const basename = path.basename(
    String(originalName || "resume").replace(/\\/g, "/")
  );

  const sanitized = basename
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 180);

  return sanitized || "resume";
};

// Candidate submits an application.
export const createApplication = async (req, res) => {
  let uploadedStoragePath = null;

  try {
    const { jobId } = req.params;
    const { coverLetter = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume.",
      });
    }

    if (
      typeof coverLetter !== "string" ||
      coverLetter.length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Cover letter must be 3000 characters or fewer.",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "Active",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "This job is no longer available.",
      });
    }

    const existingApplication = await Application.findOne({
      candidate: req.user.id,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    // Verify the actual file content before uploading it.
    const { extension, mimeType } =
      await validateResumeContent(req.file);

    const supabase = getSupabase();
    const bucket = getResumeBucket();

    // Use a random storage name rather than the user's original filename.
    const storagePath = `${req.user.id}/${randomUUID()}${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, req.file.buffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase resume upload failed.");

      return res.status(502).json({
        success: false,
        message: "Unable to store your resume. Please try again.",
      });
    }

    uploadedStoragePath = storagePath;

    const application = await Application.create({
      candidate: req.user.id,
      job: jobId,
      coverLetter: coverLetter.trim(),
      resumeOriginalName: getSafeOriginalName(req.file.originalname),
      // This field now stores the private Supabase object path.
      resumePath: storagePath,
    });

    // MongoDB successfully saved the application.
    uploadedStoragePath = null;

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      application: {
        _id: application._id,
        job: application.job,
        status: application.status,
        createdAt: application.createdAt,
      },
    });
  } catch (error) {
    // If MongoDB creation fails after the file upload,
    // remove the uploaded object to avoid an orphaned file.
    if (uploadedStoragePath) {
      try {
        const supabase = getSupabase();
        const bucket = getResumeBucket();

        const { error: cleanupError } = await supabase.storage
          .from(bucket)
          .remove([uploadedStoragePath]);

        if (cleanupError) {
          console.error("Supabase upload cleanup failed.");
        }
      } catch {
        console.error("Unable to clean up uploaded resume.");
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    if (
      error.message === "Invalid DOCX archive." ||
      error.message === "DOCX archive exceeds allowed limits." ||
      error.message ===
        "The uploaded file is not a valid Word document." ||
      error.message ===
        "The uploaded file is not a valid PDF." ||
      error.message ===
        "The uploaded file is not a valid DOC document." ||
      error.message ===
        "Only valid PDF, DOC and DOCX resumes are allowed." ||
      error.message ===
        "The uploaded resume is empty or invalid."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit application.",
    });
  }
};

// Candidate views their own applications.
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user.id,
    })
      .sort({ createdAt: -1 })
      .populate("job", "title company location type");

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get candidate applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load your applications.",
    });
  }
};

// Employer views applications for their own jobs.
export const getEmployerApplications = async (req, res) => {
  try {
    const employerJobs = await Job.find({
      employer: req.user.id,
    }).select("_id");

    const jobIds = employerJobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .select("-resumePath")
      .sort({ createdAt: -1 })
      .populate("candidate", "name email phone")
      .populate("job", "title company location");

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get employer applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load applications.",
    });
  }
};

// Employer updates application status.
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Reviewing",
      "Shortlisted",
      "Rejected",
      "Accepted",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(id).populate(
      "job",
      "employer"
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (
      !application.job ||
      application.job.employer.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this application.",
      });
    }

    application.status = status;
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated.",
      application: {
        _id: application._id,
        status: application.status,
      },
    });
  } catch (error) {
    console.error("Update application status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update application status.",
    });
  }
};

// Employer downloads a candidate's resume.
// The employer ownership check happens before Supabase is accessed.
export const downloadResume = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findById(id)
      .select("+resumePath")
      .populate("job", "employer");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (
      !application.job ||
      application.job.employer.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this resume.",
      });
    }

    if (!application.resumePath) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found.",
      });
    }

    const supabase = getSupabase();
    const bucket = getResumeBucket();

    const { data, error } = await supabase.storage
      .from(bucket)
      .download(application.resumePath);

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found.",
      });
    }

    const fileBuffer = Buffer.from(await data.arrayBuffer());

    const originalName = getSafeOriginalName(
      application.resumeOriginalName
    );

    const extension = path.extname(originalName).toLowerCase();
    const contentType =
      allowedResumeTypes[extension] || "application/octet-stream";

    res.setHeader("Content-Type", contentType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.attachment(originalName);

    return res.status(200).send(fileBuffer);
  } catch (error) {
    console.error("Resume download error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to download resume.",
    });
  }
};
