
const express = require("express");
const router = express.Router();

const Donor = require("../models/Donor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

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

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const existingDonor = await Donor.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingDonor) {
      return res.status(400).json({
        message: "Donor already registered with this email"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newDonor = new Donor({
      organizationName,
      organizationType,
      email,
      password: hashedPassword,
      phone,
      location
    });

    await newDonor.save();

    res.status(201).json({
      message: "Donor registered successfully!"
    });

  } catch (error) {
    res.status(500).json({
      message: "Donor registration failed",
      error: error.message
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

    const donor = await Donor.findOne({
      email: email.toLowerCase().trim()
    });

    if (!donor) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      donor.password
    );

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
        location: donor.location
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Donor login failed",
      error: error.message
    });
  }
});


module.exports = router;
