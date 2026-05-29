const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");

const router = express.Router();

// ──────────────────────────────────────────────
// POST /api/users
// Creates a new user account.
// Checks for duplicate email before inserting.
// ──────────────────────────────────────────────
router.post(
  "/users",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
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

      const { name, email, password } = req.body;

      // Check if a user with this email already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "A user with this email already exists",
        });
      }

      // Create the new user
      const user = await User.create({ name, email, password });

      return res.status(201).json({
        success: true,
        message: "User created successfully",
        data: user,
      });
    } catch (error) {
      console.error("Error creating user:", error.message);
      return res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
);

// ──────────────────────────────────────────────
// GET /api/users
// Returns all registered users.
// ──────────────────────────────────────────────
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password"); // exclude password from response

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error.message);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

module.exports = router;
