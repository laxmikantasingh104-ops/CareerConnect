import express from "express";
import multer from "multer";
import path from "path";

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

const allowedResumeTypes = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// Store uploads temporarily in memory.
// Permanent storage will be Supabase Storage.
const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const expectedMimeType = allowedResumeTypes[extension];

    if (!expectedMimeType || file.mimetype !== expectedMimeType) {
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
