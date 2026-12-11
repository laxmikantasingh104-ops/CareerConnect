
import mongoose from "mongoose";
import Job from "../models/Job.js";
import User from "../models/User.js";

// GET ALL ACTIVE JOBS
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: "Active" })
      .sort({ createdAt: -1 })
      .populate("employer", "name companyName");

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve jobs.",
    });
  }
};

// GET ONE JOB
export const getJobById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      status: "Active",
    }).populate("employer", "name companyName");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve job details.",
    });
  }
};

// CREATE JOB
export const createJob = async (req, res) => {
  try {
    const { title, type, location, salary, description, category } = req.body;

    if (
      !title?.trim() ||
      !type ||
      !location?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required job details.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Employer account not found or inactive.",
      });
    }

    if (user.role !== "employer") {
      return res.status(403).json({
        success: false,
        message: "Only employers can post jobs.",
      });
    }

    const job = await Job.create({
      title: title.trim(),
      company: user.companyName || user.name,
      type,
      location: location.trim(),
      salary: salary?.trim() || "Not disclosed",
      description: description.trim(),
      category: category?.trim() || "Other",
      employer: user._id,
    });

    res.status(201).json({
      success: true,
      message: "Job published successfully.",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to publish job.",
    });
  }
};

// GET JOBS CREATED BY CURRENT EMPLOYER
export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      employer: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve your jobs.",
    });
  }
};

// DELETE EMPLOYER'S OWN JOB
export const deleteJob = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      employer: req.user.id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you cannot delete this job.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete job.",
    });
  }
};
