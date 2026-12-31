
const express = require("express");
const router = express.Router();

const Donation = require("../models/Donation");
const protect = require("../middleware/authMiddleware");

// POST: Create donation (Donor only)
router.post("/", protect("donor"), async (req, res) => {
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
      description,
      donor: req.user.id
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
    const donations = await Donation.find()
      .sort({ createdAt: -1 });

    res.status(200).json(donations);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch donations",
      error: error.message
    });
  }
});


// PATCH: Update status (Only donation owner)
router.patch("/:id/status", protect("donor"), async (req, res) => {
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

    const updatedDonation = await Donation.findOneAndUpdate(
      {
        _id: req.params.id,
        donor: req.user.id
      },
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedDonation) {
      return res.status(404).json({
        message: "Donation not found or you are not the owner."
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


// DELETE: Remove donation (Only donation owner)
router.delete("/:id", protect("donor"), async (req, res) => {
  try {
    const deletedDonation = await Donation.findOneAndDelete({
      _id: req.params.id,
      donor: req.user.id
    });

    if (!deletedDonation) {
      return res.status(404).json({
        message: "Donation not found or you are not the owner."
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
