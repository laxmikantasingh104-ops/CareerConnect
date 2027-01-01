
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const createToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};

// Remove sensitive information from API responses
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  skills: user.skills || [],
  companyName: user.companyName,
  profileImage: user.profileImage,
  createdAt: user.createdAt,
});

// REGISTER
export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      companyName,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (role === "employer" && !companyName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required for employers.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone,
      companyName: role === "employer" ? companyName.trim() : "",
    });

    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    next(error);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT USER
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE CURRENT USER PROFILE
export const updateMe = async (req, res, next) => {
  try {
    const { name, phone, skills } = req.body;

    const updates = {};

    if (typeof name === "string") {
      const trimmedName = name.trim();

      if (trimmedName.length < 2 || trimmedName.length > 80) {
        return res.status(400).json({
          success: false,
          message: "Name must contain 2–80 characters.",
        });
      }

      updates.name = trimmedName;
    }

    if (typeof phone === "string") {
      const trimmedPhone = phone.trim();

      if (trimmedPhone.length > 20) {
        return res.status(400).json({
          success: false,
          message: "Phone number is too long.",
        });
      }

      updates.phone = trimmedPhone;
    }

    if (Array.isArray(skills)) {
      if (skills.length > 30) {
        return res.status(400).json({
          success: false,
          message: "You can add a maximum of 30 skills.",
        });
      }

      const cleanedSkills = skills
        .filter((skill) => typeof skill === "string")
        .map((skill) => skill.trim())
        .filter(Boolean);

      if (
        cleanedSkills.length !== skills.length ||
        cleanedSkills.some((skill) => skill.length > 50)
      ) {
        return res.status(400).json({
          success: false,
          message: "Each skill must be a valid string of up to 50 characters.",
        });
      }

      updates.skills = [...new Set(
        cleanedSkills.map((skill) => skill.toLowerCase())
      )];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile changes provided.",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user.id,
        isActive: true,
      },
      {
        $set: updates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};
