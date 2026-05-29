const mongoose = require("mongoose");

// ──────────────────────────────────────────────
// User Schema
// Stores basic user credentials and profile info.
// Email is unique and validated via regex pattern.
// ──────────────────────────────────────────────

const userSchema = new mongoose.Schema(
  {
    // Full name of the user (whitespace trimmed)
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    // Email address — must be unique across all users
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please provide a valid email address",
      ],
    },

    // Password — minimum 6 characters (stored as plain text for now)
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
    },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
