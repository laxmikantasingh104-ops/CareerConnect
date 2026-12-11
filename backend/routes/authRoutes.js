
import express from "express";
import { body, validationResult } from "express-validator";

import {
  register,
  login,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// Registration
router.post(
  "/register",
  [
    body("name")
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage("Name must contain 2–80 characters."),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address."),

    body("password")
      .isString()
      .isLength({ min: 8, max: 72 })
      .withMessage("Password must contain 8–72 characters."),

    body("role")
      .isIn(["candidate", "employer"])
      .withMessage("Role must be candidate or employer."),

    body("phone")
      .optional()
      .isString()
      .trim()
      .isLength({ max: 20 })
      .withMessage("Phone number is too long."),

    body("companyName")
      .optional()
      .isString()
      .trim()
      .isLength({ max: 120 })
      .withMessage("Company name is too long."),
  ],
  validateRequest,
  register
);

// Login
router.post(
  "/login",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address."),

    body("password")
      .isString()
      .notEmpty()
      .withMessage("Password is required."),
  ],
  validateRequest,
  login
);

// Current authenticated user
router.get("/me", protect, getMe);

export default router;
