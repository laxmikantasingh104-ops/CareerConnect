
import express from "express";

import {
  getJobs,
  getJobById,
  createJob,
  getMyJobs,
  deleteJob,
} from "../controllers/jobController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getJobs);

// Employer-only routes
router.get(
  "/my",
  protect,
  authorizeRoles("employer"),
  getMyJobs
);

router.post(
  "/",
  protect,
  authorizeRoles("employer"),
  createJob
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("employer"),
  deleteJob
);

// Keep this after /my to avoid route conflicts
router.get("/:id", getJobById);

export default router;
