
const helmet = require("helmet");
const scanRoutes = require("./routes/scanRoutes");
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const express = require("express");

const app = express();
app.use(helmet());

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/scan", scanRoutes);
const testRoutes = require("./routes/testRoutes");

app.use("/api", testRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "PhishGuard Backend is running!"
  });
});

const PORT = 5000;

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

