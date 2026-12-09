
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Temporary user storage
const users = [];

// ==========================
// Registration API
// ==========================

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Check if user already exists
    const existingUser = users.find(
      (u) => u.email === email
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Store user temporarily
    users.push({
      name,
      email,
      password: hashedPassword
    });

    const token = jwt.sign(
  { email },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

res.status(201).json({
  success: true,
  message: "Registration successful",
  token,
  user: {
    name,
    email
  }
});
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


// ==========================
// Login API
// ==========================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find user
    const user = users.find(
      (u) => u.email === email
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
  success: true,
  message: "Login successful",
  token,
  user: {
    name: user.name,
    email: user.email
  }
});

  } catch (error) {
  console.error("Login Error:", error);

  res.status(500).json({
    success: false,
    message: "Server error"
  });
}
});

module.exports = router;
