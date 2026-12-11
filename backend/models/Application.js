import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    resumeOriginalName: {
      type: String,
      required: true,
    },

    resumePath: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Reviewing",
        "Shortlisted",
        "Rejected",
        "Accepted",
      ],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent one candidate from applying twice to the same job.
applicationSchema.index(
  { candidate: 1, job: 1 },
  { unique: true }
);

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;