const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const donationRoutes = require("./routes/donationRoutes");
const ngoRoutes = require("./routes/ngoRoutes");
const donorRoutes = require("./routes/donorRoutes");
const requestRoutes = require("./routes/requestRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const { markExpiredDonations } = require("./utils/expiryHelper");

const app = express();
const PORT = process.env.PORT || 5000;

// Fail fast if critical environment variables are missing
const requiredEnvVars = ["MONGO_URI", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);
if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}`
  );
  process.exit(1);
}

// CORS configuration (supports comma-separated CLIENT_URL origins)
const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests, curl, and Postman (no Origin header)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true
  })
);
app.use(express.json());

// API Routes
app.use("/api/donations", donationRoutes);
app.use("/api/ngos", ngoRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/analytics", analyticsRoutes);

// Health / default route
app.get("/", (req, res) => {
  res.json({
    name: "MealBridge API",
    status: "running"
  });
});

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    message: "API endpoint not found."
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON payload."
    });
  }

  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: "Something went wrong on the server."
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    // Run an initial expiry sweep and repeat every 5 minutes
    markExpiredDonations().catch((err) =>
      console.error("Initial expiry sweep error:", err.message)
    );
    const expiryTimer = setInterval(() => {
      markExpiredDonations().catch((err) =>
        console.error("Scheduled expiry sweep error:", err.message)
      );
    }, 5 * 60 * 1000);
    if (typeof expiryTimer.unref === "function") {
      expiryTimer.unref();
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

