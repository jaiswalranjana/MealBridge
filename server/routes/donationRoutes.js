
const express = require("express");
const router = express.Router();

const Donation = require("../models/Donation");

// POST: Create a new donation
router.post("/", async (req, res) => {
  try {
    const {
      foodName,
      foodType,
      quantity,
      location,
      expiryDate,
      description
    } = req.body;

    const donation = new Donation({
      foodName,
      foodType,
      quantity,
      location,
      expiryDate,
      description
    });

    const savedDonation = await donation.save();

    res.status(201).json({
      message: "Donation created successfully!",
      donation: savedDonation
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to create donation",
      error: error.message
    });
  }
});

// GET: Fetch all donations
router.get("/", async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });

    res.status(200).json(donations);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch donations",
      error: error.message
    });
  }
});


// PATCH: Update donation status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Available",
      "Requested",
      "Accepted",
      "Completed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid donation status"
      });
    }

    const updatedDonation = await Donation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedDonation) {
      return res.status(404).json({
        message: "Donation not found"
      });
    }

    res.status(200).json({
      message: "Donation status updated successfully!",
      donation: updatedDonation
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update donation status",
      error: error.message
    });
  }
});


// DELETE: Remove a donation
router.delete("/:id", async (req, res) => {
  try {
    const deletedDonation = await Donation.findByIdAndDelete(
      req.params.id
    );

    if (!deletedDonation) {
      return res.status(404).json({
        message: "Donation not found"
      });
    }

    res.status(200).json({
      message: "Donation deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete donation",
      error: error.message
    });
  }
});

module.exports = router;
