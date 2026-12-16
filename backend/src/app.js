const express = require("express");
const cors = require("cors");

const workflowRoutes = require("./routes/workflowRoutes");
const aiRoutes = require("./routes/aiRoutes");
const executionRoutes = require("./routes/executionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// CORS configuration
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));

// Request body parsing
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NexFlow API is running",
  });
});

// API routes
app.use("/api/workflows", workflowRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/executions", executionRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Not found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error("API Error:", err.message);

  const statusCode = err.status || err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal server error." : err.message,
  });
});

module.exports = app;
