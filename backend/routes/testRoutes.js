
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

// Normal test route
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "PhishGuard API is working!"
  });
});

// Protected route
router.get("/protected", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "You are authorized!",
    user: req.user
  });
});

module.exports = router;
