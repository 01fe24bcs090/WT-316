const mongoose = require("mongoose");

// ──────────────────────────────────────────────
// Subscription Schema
// Represents a user's subscription plan (Mini / Family / Ultra).
// expiryDate is auto-calculated via pre-save middleware.
// ──────────────────────────────────────────────

const subscriptionSchema = new mongoose.Schema(
  {
    // Reference to the user who owns this subscription
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    // Plan tier — controls pricing, quality, device limit, etc.
    planName: {
      type: String,
      enum: {
        values: ["Mini", "Family", "Ultra"],
        message: "Plan must be one of: Mini, Family, Ultra",
      },
      required: [true, "Plan name is required"],
    },

    // Monthly cost in INR (₹)
    monthlyCost: {
      type: Number,
      required: [true, "Monthly cost is required"],
    },

    // Maximum streaming resolution for the plan
    streamingQuality: {
      type: String,
      enum: {
        values: ["480p", "1080p", "4K"],
        message: "Streaming quality must be one of: 480p, 1080p, 4K",
      },
      required: [true, "Streaming quality is required"],
    },

    // Number of devices that can stream simultaneously
    maxDevices: {
      type: Number,
      required: [true, "Max devices is required"],
      min: [1, "At least 1 device is required"],
    },

    // How many days the subscription lasts
    subscriptionValidity: {
      type: Number,
      required: [true, "Subscription validity (in days) is required"],
    },

    // When the subscription started
    startDate: {
      type: Date,
      default: Date.now,
    },

    // When the subscription expires (auto-calculated in pre-save hook)
    expiryDate: {
      type: Date,
    },

    // Whether the subscription is currently active
    isActive: {
      type: Boolean,
      default: true,
    },

    // Maximum number of movies allowed in the watchlist
    watchlistLimit: {
      type: Number,
      required: [true, "Watchlist limit is required"],
    },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

// ──────────────────────────────────────────────
// Pre-save Middleware
// Automatically sets expiryDate = startDate + subscriptionValidity days.
// Runs every time the document is saved (create or update).
// ──────────────────────────────────────────────
subscriptionSchema.pre("save", function (next) {
  if (this.startDate && this.subscriptionValidity) {
    const start = new Date(this.startDate);
    start.setDate(start.getDate() + this.subscriptionValidity);
    this.expiryDate = start;
  }
  next();
});

module.exports = mongoose.model("Subscription", subscriptionSchema);
