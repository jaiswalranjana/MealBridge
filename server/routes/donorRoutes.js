const express = require("express");
const router = express.Router();

const Donor = require("../models/Donor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const protect = require("../middleware/authMiddleware");

const ALLOWED_ORG_TYPES = ["College", "Restaurant", "Event Organizer"];

// POST: Register Donor
router.post("/register", async (req, res) => {
  try {
    const {
      organizationName,
      organizationType,
      email,
      password,
      phone,
      location
    } = req.body;

    if (
      !organizationName ||
      !organizationType ||
      !email ||
      !password ||
      !phone ||
      !location
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address"
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const existingDonor = await Donor.findOne({ email: normalizedEmail });

    if (existingDonor) {
      return res.status(409).json({
        message: "Donor already registered with this email"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newDonor = new Donor({
      organizationName: organizationName.trim(),
      organizationType,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      location: location.trim()
    });

    await newDonor.save();

    res.status(201).json({
      message: "Donor registered successfully!"
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Donor already registered with this email"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid registration details. Please check your inputs."
      });
    }

    console.error("Donor registration error:", error);
    res.status(500).json({
      message: "Donor registration failed. Please try again later."
    });
  }
});


// POST: Donor Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const donor = await Donor.findOne({ email: normalizedEmail });

    if (!donor) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(password, donor.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: donor._id, role: "donor" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful!",
      token,
      donor: {
        id: donor._id,
        organizationName: donor.organizationName,
        organizationType: donor.organizationType,
        email: donor.email,
        phone: donor.phone,
        location: donor.location
      }
    });
  } catch (error) {
    console.error("Donor login error:", error);
    res.status(500).json({
      message: "Donor login failed. Please try again later."
    });
  }
});


// GET: Current donor profile
router.get("/me", protect("donor"), async (req, res) => {
  try {
    const donor = await Donor.findById(req.user.id).select("-password");
    if (!donor) {
      return res.status(404).json({
        message: "Donor account not found."
      });
    }

    res.status(200).json({
      id: donor._id,
      organizationName: donor.organizationName,
      organizationType: donor.organizationType,
      email: donor.email,
      phone: donor.phone,
      location: donor.location,
      createdAt: donor.createdAt
    });
  } catch (error) {
    console.error("Fetch donor profile error:", error);
    res.status(500).json({
      message: "Failed to load donor profile."
    });
  }
});

// PATCH: Update current donor profile
router.patch("/me", protect("donor"), async (req, res) => {
  try {
    const { organizationName, organizationType, phone, location } = req.body;

    if (!organizationName || !organizationType || !phone || !location) {
      return res.status(400).json({
        message: "Organization name, type, phone, and location are required."
      });
    }

    if (!ALLOWED_ORG_TYPES.includes(organizationType)) {
      return res.status(400).json({
        message: "Please select a valid organization type."
      });
    }

    const updated = await Donor.findByIdAndUpdate(
      req.user.id,
      {
        organizationName: String(organizationName).trim(),
        organizationType,
        phone: String(phone).trim(),
        location: String(location).trim()
      },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!updated) {
      return res.status(404).json({
        message: "Donor account not found."
      });
    }

    res.status(200).json({
      message: "Profile updated successfully!",
      donor: {
        id: updated._id,
        organizationName: updated.organizationName,
        organizationType: updated.organizationType,
        email: updated.email,
        phone: updated.phone,
        location: updated.location
      }
    });
  } catch (error) {
    console.error("Update donor profile error:", error);
    res.status(500).json({
      message: "Failed to update donor profile."
    });
  }
});

module.exports = router;
