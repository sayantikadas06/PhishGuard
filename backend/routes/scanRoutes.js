
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

// URL Scan API
router.post("/url", authMiddleware, (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        message: "URL is required"
      });
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid URL format"
      });
    }

    const warnings = [];

    if (parsedUrl.protocol !== "https:") {
      warnings.push("URL does not use HTTPS");
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(parsedUrl.hostname)) {
      warnings.push("URL uses an IP address");
    }

    const suspiciousWords = [
      "login",
      "verify",
      "account",
      "bank",
      "password"
    ];

    if (
      suspiciousWords.some(word =>
        parsedUrl.href.toLowerCase().includes(word)
      )
    ) {
      warnings.push("URL contains suspicious keywords");
    }

    res.json({
      success: true,
      url: url,
      riskLevel: warnings.length > 0 ? "Potential Risk" : "Low Risk",
      warnings: warnings,
      message: "URL scan completed"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "URL scanning failed"
    });
  }
});

// Message Scan API
router.post("/message", authMiddleware, (req, res) => {
  try {
    const { message } = req.body;

    // Check if message is provided
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required"
      });
    }

    const suspiciousWords = [
      "urgent",
      "immediately",
      "blocked",
      "suspended",
      "verify",
      "password",
      "otp",
      "lottery",
      "winner",
      "prize"
    ];

    const detectedWords = suspiciousWords.filter(word =>
      message.toLowerCase().includes(word)
    );

    res.json({
      success: true,
      message: message,
      riskLevel: detectedWords.length > 0 ? "Potential Risk" : "Low Risk",
      detectedWords: detectedWords,
      messageStatus: detectedWords.length > 0
        ? "Suspicious message detected"
        : "No suspicious keywords detected"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Message scanning failed"
    });
  }
});



module.exports = router;
