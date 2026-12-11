
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: 120,
    },

    type: {
      type: String,
      required: true,
      enum: ["Internship", "Full-time", "Part-time", "Remote"],
    },

    salary: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "Not disclosed",
    },

    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "Other",
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
      maxlength: 5000,
    },

    responsibilities: {
      type: [String],
      default: [],
    },

    requirements: {
      type: [String],
      default: [],
    },

    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Closed"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;
