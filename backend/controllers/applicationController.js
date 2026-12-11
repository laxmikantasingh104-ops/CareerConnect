import fs from "fs";
import mongoose from "mongoose";
import Application from "../models/Application.js";
import Job from "../models/Job.js";

// Candidate submits an application
export const createApplication = async (req, res) => {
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

    if (typeof coverLetter !== "string" || coverLetter.length > 3000) {
      fs.unlinkSync(req.file.path);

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
      fs.unlinkSync(req.file.path);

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
      fs.unlinkSync(req.file.path);

      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    const application = await Application.create({
      candidate: req.user.id,
      job: jobId,
      coverLetter: coverLetter.trim(),
      resumeOriginalName: req.file.originalname,
      resumePath: req.file.path,
    });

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
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    console.error("Create application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit application.",
    });
  }
};

// Candidate views their own applications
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

// Employer views applications for their own jobs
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

// Employer updates application status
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

// Employer downloads a candidate's resume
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
      application.job.employer.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this resume.",
      });
    }

    if (!fs.existsSync(application.resumePath)) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found.",
      });
    }

    return res.download(
      application.resumePath,
      application.resumeOriginalName
    );
  } catch (error) {
    console.error("Resume download error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to download resume.",
    });
  }
};