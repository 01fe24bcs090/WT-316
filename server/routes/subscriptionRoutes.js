const express = require("express");
const { body, param, validationResult } = require("express-validator");
const Subscription = require("../models/Subscription");
const User = require("../models/User");

const router = express.Router();

// ──────────────────────────────────────────────
// Plan Configuration Map
// Maps each plan tier to its pricing, quality,
// device limit, validity, and watchlist cap.
// ──────────────────────────────────────────────
const PLAN_CONFIG = {
  Mini: {
    monthlyCost: 499,
    streamingQuality: "480p",
    maxDevices: 1,
    subscriptionValidity: 30,
    watchlistLimit: 5,
  },
  Family: {
    monthlyCost: 899,
    streamingQuality: "1080p",
    maxDevices: 3,
    subscriptionValidity: 30,
    watchlistLimit: 15,
  },
  Ultra: {
    monthlyCost: 1499,
    streamingQuality: "4K",
    maxDevices: 5,
    subscriptionValidity: 30,
    watchlistLimit: 30,
  },
};

// ──────────────────────────────────────────────
// POST /api/subscribe
// Creates a new subscription for a user.
// Auto-fills plan details from PLAN_CONFIG.
// Prevents duplicate active subscriptions for
// the same user + plan combination.
// ──────────────────────────────────────────────
router.post(
  "/subscribe",
  [
    body("userId").notEmpty().withMessage("User ID is required"),
    body("planName")
      .isIn(["Mini", "Family", "Ultra"])
      .withMessage("Plan must be one of: Mini, Family, Ultra"),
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

      const { userId, planName } = req.body;

      // Verify that the user actually exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Check for an existing ACTIVE subscription for the same user + plan
      const existingSubscription = await Subscription.findOne({
        userId,
        planName,
        isActive: true,
      });

      if (existingSubscription) {
        return res.status(400).json({
          success: false,
          message: `User already has an active "${planName}" subscription`,
        });
      }

      // Pull plan details from the config map
      const planDetails = PLAN_CONFIG[planName];

      // Create the subscription (expiryDate is auto-calculated via pre-save hook)
      const subscription = await Subscription.create({
        userId,
        planName,
        ...planDetails,
      });

      return res.status(201).json({
        success: true,
        message: `Successfully subscribed to the "${planName}" plan`,
        data: subscription,
      });
    } catch (error) {
      console.error("Error creating subscription:", error.message);
      return res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
);

// ──────────────────────────────────────────────
// PUT /api/subscription/renew
// Renews an existing subscription by extending
// the expiryDate by subscriptionValidity days
// from the current date, and re-activating it.
// ──────────────────────────────────────────────
router.put(
  "/subscription/renew",
  [body("subscriptionId").notEmpty().withMessage("Subscription ID is required")],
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

      const { subscriptionId } = req.body;

      // Find the subscription to renew
      const subscription = await Subscription.findById(subscriptionId);
      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: "Subscription not found",
        });
      }

      // Renew: reset startDate to now, re-activate, and let pre-save recalculate expiryDate
      subscription.startDate = new Date();
      subscription.isActive = true;

      // Save triggers the pre-save hook → expiryDate = startDate + subscriptionValidity
      const renewed = await subscription.save();

      return res.status(200).json({
        success: true,
        message: `Subscription renewed successfully. New expiry: ${renewed.expiryDate.toDateString()}`,
        data: renewed,
      });
    } catch (error) {
      console.error("Error renewing subscription:", error.message);
      return res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
);

// ──────────────────────────────────────────────
// GET /api/subscriptions
// Returns ALL subscriptions, populated with
// the associated user's name and email.
// ──────────────────────────────────────────────
router.get("/subscriptions", async (req, res) => {
  try {
    const subscriptions = await Subscription.find().populate(
      "userId",
      "name email"
    );

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions,
    });
  } catch (error) {
    console.error("Error fetching subscriptions:", error.message);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// ──────────────────────────────────────────────
// GET /api/subscriptions/:userId
// Returns all subscriptions for a specific user.
// ──────────────────────────────────────────────
router.get(
  "/subscriptions/:userId",
  [param("userId").notEmpty().withMessage("User ID is required")],
  async (req, res) => {
    try {
      const { userId } = req.params;

      // Verify that the user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const subscriptions = await Subscription.find({ userId }).populate(
        "userId",
        "name email"
      );

      return res.status(200).json({
        success: true,
        count: subscriptions.length,
        data: subscriptions,
      });
    } catch (error) {
      console.error("Error fetching user subscriptions:", error.message);
      return res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
);

module.exports = router;
