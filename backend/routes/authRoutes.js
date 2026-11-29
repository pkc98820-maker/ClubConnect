
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// =============================
// STUDENT SIGNUP
// =============================
router.post("/signup", async (req, res) => {
  try {
    const {
      name,
      username,
      email,
      password,
      confirmPassword,
      studentId,
      department
    } = req.body;

    // Required fields
    if (!name || !username || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: "All required fields must be filled"
      });
    }

    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    // Validate username
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(cleanUsername)) {
      return res.status(400).json({
        message: "Username must be 3-20 characters and contain only letters, numbers, dots or underscores"
      });
    }

    // Validate email
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address"
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match"
      });
    }

    // Check existing email or username
    const existingUser = await User.findOne({
      $or: [
        { email: cleanEmail },
        { username: cleanUsername }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        message:
          existingUser.email === cleanEmail
            ? "Email already registered"
            : "Username already taken"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Always create a student account through public signup
    const newUser = await User.create({
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      studentId: studentId || "",
      department: department || "",
      role: "student"
    });

    return res.status(201).json({
      message: "Signup successful",
      user: {
        id: newUser._id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or username already exists"
      });
    }

    console.error("Signup error:", error);

    return res.status(500).json({
      message: "Signup failed"
    });
  }
});


// =============================
// LOGIN WITH EMAIL OR USERNAME
// =============================
router.post("/login", async (req, res) => {
  try {
    const { email, username, identifier, password } = req.body;

    const loginValue = (identifier || email || username || "")
      .trim()
      .toLowerCase();

    if (!loginValue || !password) {
      return res.status(400).json({
        message: "Username/email and password are required"
      });
    }

    // Find account using email or username
    const user = await User.findOne({
      $or: [
        { email: loginValue },
        { username: loginValue }
      ]
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid username/email or password"
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive. Contact administrator."
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid username/email or password"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Generate token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username || "",
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed"
    });
  }
});

module.exports = router;
