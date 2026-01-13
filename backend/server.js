const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const cameraRoutes = require("./routes/cameras");
const zoneRoutes = require("./routes/zones");
const eventRoutes = require("./routes/events");
const statusRoutes = require("./routes/status");
const docsRoutes = require("./routes/docs");

const app = express();
const PORT = process.env.PORT || 8000;

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === "production" ? 100 : 1000, // Higher limit for development
});
app.use(limiter);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/v1/users", authRoutes);
app.use("/api/v1/cameras", cameraRoutes);
app.use("/api/v1/zones", zoneRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/status", statusRoutes);
app.use("/doc", docsRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Backend API available at http://localhost:${PORT}/api/v1`);
  console.log(`Health check at http://localhost:${PORT}/health`);
});

module.exports = app;
