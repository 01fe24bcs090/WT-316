const express = require("express");
const { body, param, validationResult } = require("express-validator");
const Watchlist = require("../models/Watchlist");
const Subscription = require("../models/Subscription");

const router = express.Router();

// ──────────────────────────────────────────────
// POST /api/watchlist/add
// Adds a movie to a user's watchlist.
// Validates that the subscription is active and
// not expired, and that the watchlist limit has
// not been reached.
// ──────────────────────────────────────────────
router.post(
  "/watchlist/add",
  [
    body("userId").notEmpty().withMessage("User ID is required"),
    body("subscriptionId").notEmpty().withMessage("Subscription ID is required"),
    body("movieTitle").notEmpty().withMessage("Movie title is required"),
    body("movieGenre").notEmpty().withMessage("Movie genre is required"),
  ],
  async (req, res) => {
    try {
      // Validate request body
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { userId, subscriptionId, movieTitle, movieGenre } = req.body;

      // ── Step 1: Verify the subscription exists ──
      const subscription = await Subscription.findById(subscriptionId);
      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: "Subscription not found",
        });
      }

      // ── Step 2: Check that the subscription is still active ──
      if (!subscription.isActive) {
        return res.status(400).json({
          success: false,
          message: "Subscription is not active. Please renew your subscription.",
        });
      }

      // ── Step 3: Check that the subscription has not expired ──
      if (new Date() > new Date(subscription.expiryDate)) {
        return res.status(400).json({
          success: false,
          message: "Subscription has expired. Please renew your subscription.",
        });
      }

      // ── Step 4: Find or create a watchlist for this user + subscription combo ──
      let watchlist = await Watchlist.findOne({ userId, subscriptionId });

      if (!watchlist) {
        // No watchlist exists yet — create a fresh one
        watchlist = new Watchlist({
          userId,
          subscriptionId,
          movies: [],
        });
      }

      // ── Step 5: Enforce the watchlist limit from the subscription plan ──
      if (watchlist.movies.length >= subscription.watchlistLimit) {
        return res.status(400).json({
          success: false,
          message: `Watchlist limit reached (${subscription.watchlistLimit} movies). Upgrade your plan to add more.`,
        });
      }

      // ── Step 6: Add the movie to the watchlist ──
      watchlist.movies.push({
        title: movieTitle,
        genre: movieGenre,
      });

      const updatedWatchlist = await watchlist.save();

      return res.status(201).json({
        success: true,
        message: `"${movieTitle}" added to your watchlist`,
        data: updatedWatchlist,
      });
    } catch (error) {
      console.error("Error adding to watchlist:", error.message);
      return res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
);

// ──────────────────────────────────────────────
// GET /api/watchlist/:userId
// Returns the watchlist for a specific user,
// populated with subscription details.
// ──────────────────────────────────────────────
router.get(
  "/watchlist/:userId",
  [param("userId").notEmpty().withMessage("User ID is required")],
  async (req, res) => {
    try {
      const { userId } = req.params;

      const watchlist = await Watchlist.find({ userId }).populate(
        "subscriptionId",
        "planName streamingQuality maxDevices watchlistLimit isActive expiryDate"
      );

      if (!watchlist || watchlist.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No watchlist found for this user",
        });
      }

      return res.status(200).json({
        success: true,
        count: watchlist.length,
        data: watchlist,
      });
    } catch (error) {
      console.error("Error fetching watchlist:", error.message);
      return res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
);

module.exports = router;
