const mongoose = require("mongoose");

// ──────────────────────────────────────────────
// Watchlist Schema
// Stores a list of movies saved by a user under a specific subscription.
// Each movie entry includes title, genre, and the date it was added.
// ──────────────────────────────────────────────

const watchlistSchema = new mongoose.Schema(
  {
    // Reference to the user who owns this watchlist
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    // Reference to the subscription this watchlist belongs to
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      required: [true, "Subscription ID is required"],
    },

    // Array of movies added to the watchlist
    movies: [
      {
        // Title of the movie
        title: {
          type: String,
          required: [true, "Movie title is required"],
        },

        // Genre of the movie (e.g., Action, Comedy, Drama)
        genre: {
          type: String,
          required: [true, "Movie genre is required"],
        },

        // Timestamp when the movie was added to the watchlist
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

module.exports = mongoose.model("Watchlist", watchlistSchema);
