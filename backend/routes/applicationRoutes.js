import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

import {
  createApplication,
  getMyApplications,
  getEmployerApplications,
  updateApplicationStatus,
  downloadResume,
} from "../controllers/applicationController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Create the resume storage directory.
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const resumeDirectory = path.resolve(
  currentDirectory,
  "../uploads/resumes"
);

fs.mkdirSync(resumeDirectory, { recursive: true });

const allowedExtensions = [".pdf", ".doc", ".docx"];

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, resumeDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    callback(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return callback(
        new Error("Only PDF, DOC and DOCX resumes are allowed.")
      );
    }

    callback(null, true);
  },
});

// Convert upload errors into readable API responses.
const uploadResume = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next();
  });
};

// Candidate routes
router.post(
  "/:jobId",
  protect,
  authorizeRoles("candidate"),
  uploadResume,
  createApplication
);

router.get(
  "/my",
  protect,
  authorizeRoles("candidate"),
  getMyApplications
);

// Employer routes
router.get(
  "/employer",
  protect,
  authorizeRoles("employer"),
  getEmployerApplications
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("employer"),
  updateApplicationStatus
);

router.get(
  "/:id/resume",
  protect,
  authorizeRoles("employer"),
  downloadResume
);

export default router;