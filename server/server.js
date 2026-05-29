// ──────────────────────────────────────────────
// Amazon Prime Video — Backend Server
// Entry point: loads env, connects to MongoDB,
// mounts all API routes, and starts listening.
// ──────────────────────────────────────────────

const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

// Load environment variables from .env file
dotenv.config();

// Import route modules
const userRoutes = require("./routes/userRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const watchlistRoutes = require("./routes/watchlistRoutes");

// ── Initialize Express App ──
const app = express();

// ── Middleware ──
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse incoming JSON request bodies

// ── API Routes ──
// All routes are mounted under the /api prefix
app.use("/api", userRoutes); // /api/users
app.use("/api", subscriptionRoutes); // /api/subscribe, /api/subscriptions, /api/subscription/renew
app.use("/api", watchlistRoutes); // /api/watchlist

// ── Root Health-Check Endpoint ──
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🎬 Amazon Prime Video API is running",
  });
});

// ── MongoDB Connection & Server Start ──
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/prime_video";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("──────────────────────────────────────────────");
    console.log("✅  MongoDB connected successfully");
    console.log(`📦  Database: ${MONGO_URI}`);
    console.log("──────────────────────────────────────────────");

    // Start the Express server only after DB connection succeeds
    app.listen(PORT, () => {
      console.log(`🚀  Server is running on http://localhost:${PORT}`);
      console.log(`📡  API base URL: http://localhost:${PORT}/api`);
      console.log("──────────────────────────────────────────────");
    });
  })
  .catch((err) => {
    console.error("──────────────────────────────────────────────");
    console.error("❌  MongoDB connection FAILED:", err.message);
    console.error("──────────────────────────────────────────────");
    process.exit(1); // Exit with failure code
  });
