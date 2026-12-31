const express = require("express");
const router = express.Router();

const NGO = require("../models/NGO");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// POST: Register a new NGO
router.post("/register", async (req, res) => {
  try {
    const { ngoName, email, password, phone, location } = req.body;

    if (!ngoName || !email || !password || !phone || !location) {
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

    const existingNGO = await NGO.findOne({ email: normalizedEmail });

    if (existingNGO) {
      return res.status(409).json({
        message: "NGO already registered with this email"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newNGO = new NGO({
      ngoName: ngoName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      location: location.trim()
    });

    await newNGO.save();

    res.status(201).json({
      message: "NGO registered successfully!"
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "NGO already registered with this email"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid registration details. Please check your inputs."
      });
    }

    console.error("NGO registration error:", error);
    res.status(500).json({
      message: "NGO registration failed. Please try again later."
    });
  }
});

// POST: NGO Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const ngo = await NGO.findOne({ email: normalizedEmail });

    if (!ngo) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(password, ngo.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: ngo._id, role: "ngo" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful!",
      token,
      ngo: {
        id: ngo._id,
        ngoName: ngo.ngoName,
        email: ngo.email,
        phone: ngo.phone,
        location: ngo.location
      }
    });
  } catch (error) {
    console.error("NGO login error:", error);
    res.status(500).json({
      message: "NGO login failed. Please try again later."
    });
  }
});

module.exports = router;