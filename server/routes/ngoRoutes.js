const express = require("express");
const router = express.Router();

const NGO = require("../models/NGO");
const bcrypt = require("bcryptjs");

// POST: Register a new NGO
router.post("/register", async (req, res) => {
  try {
    const { ngoName, email, password, phone, location } = req.body;

    if (!ngoName || !email || !password || !phone || !location) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const existingNGO = await NGO.findOne({ email });

    if (existingNGO) {
      return res.status(400).json({
        message: "NGO already registered with this email"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newNGO = new NGO({
      ngoName,
      email,
      password: hashedPassword,
      phone,
      location
    });

    await newNGO.save();

    res.status(201).json({
      message: "NGO registered successfully!"
    });

  } catch (error) {
    res.status(500).json({
      message: "NGO registration failed",
      error: error.message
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

    const ngo = await NGO.findOne({ email });

    if (!ngo) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      ngo.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = require("jsonwebtoken").sign(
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
        location: ngo.location
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "NGO login failed",
      error: error.message
    });
  }
});

module.exports = router;