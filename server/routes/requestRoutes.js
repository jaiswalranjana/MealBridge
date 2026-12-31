const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Donation = require("../models/Donation");
const DonationRequest = require("../models/DonationRequest");
const protect = require("../middleware/authMiddleware");

// POST: NGO creates a request for an available donation
router.post("/", protect("ngo"), async (req, res) => {
  try {
    const { donationId, message = "", pickupTime = null } = req.body;

    if (!donationId || !mongoose.isValidObjectId(donationId)) {
      return res.status(400).json({
        message: "A valid donation ID is required."
      });
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({
        message: "Donation not found."
      });
    }

    if (!donation.donor) {
      return res.status(400).json({
        message: "This legacy donation has no linked donor and cannot be requested."
      });
    }

    if (donation.expiryDate && new Date(donation.expiryDate).getTime() <= Date.now()) {
      if (["Available", "Requested"].includes(donation.status)) {
        donation.status = "Expired";
        await donation.save();
      }
      return res.status(400).json({
        message: "This donation has expired and can no longer be requested."
      });
    }

    if (!["Available", "Requested"].includes(donation.status)) {
      return res.status(409).json({
        message: `This donation is already ${donation.status.toLowerCase()} and cannot be requested.`
      });
    }

    const existingActiveRequest = await DonationRequest.findOne({
      donation: donation._id,
      ngo: req.user.id,
      status: { $in: ["Pending", "Accepted"] }
    });

    if (existingActiveRequest) {
      return res.status(409).json({
        message: "You already have an active request for this donation."
      });
    }

    let parsedPickupTime = null;
    if (pickupTime) {
      parsedPickupTime = new Date(pickupTime);
      if (Number.isNaN(parsedPickupTime.getTime())) {
        return res.status(400).json({
          message: "Please provide a valid pickup time."
        });
      }
      if (parsedPickupTime.getTime() < Date.now()) {
        return res.status(400).json({
          message: "Preferred pickup time cannot be in the past."
        });
      }
      if (parsedPickupTime.getTime() > new Date(donation.expiryDate).getTime()) {
        return res.status(400).json({
          message: "Preferred pickup time must be before the donation expiry deadline."
        });
      }
    }

    const cleanMessage = String(message).trim().slice(0, 500);

    const requestDoc = await DonationRequest.create({
      donation: donation._id,
      ngo: req.user.id,
      donor: donation.donor,
      message: cleanMessage,
      pickupTime: parsedPickupTime,
      status: "Pending"
    });

    await Donation.findOneAndUpdate(
      { _id: donation._id, status: "Available" },
      { status: "Requested" }
    );

    const populated = await DonationRequest.findById(requestDoc._id)
      .populate("donation", "foodName foodType quantity location expiryDate status")
      .populate("donor", "organizationName organizationType location phone");

    res.status(201).json({
      message: "Donation request sent successfully!",
      request: populated
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You already have an active request for this donation."
      });
    }
    console.error("Create request error:", error);
    res.status(500).json({
      message: "Failed to create request. Please try again later."
    });
  }
});

// GET: NGO views all requests they have submitted
router.get("/mine", protect("ngo"), async (req, res) => {
  try {
    const requests = await DonationRequest.find({ ngo: req.user.id })
      .populate("donation", "foodName foodType quantity location expiryDate status description")
      .populate("donor", "organizationName organizationType location phone")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    console.error("Fetch NGO requests error:", error);
    res.status(500).json({
      message: "Failed to fetch your requests. Please try again later."
    });
  }
});

// PATCH: NGO cancels their own pending request
router.patch("/:id/cancel", protect("ngo"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid request ID."
      });
    }

    const requestDoc = await DonationRequest.findOne({
      _id: req.params.id,
      ngo: req.user.id
    });

    if (!requestDoc) {
      return res.status(404).json({
        message: "Request not found."
      });
    }

    if (requestDoc.status !== "Pending") {
      return res.status(400).json({
        message: "Only pending requests can be cancelled."
      });
    }

    requestDoc.status = "Cancelled";
    requestDoc.respondedAt = new Date();
    await requestDoc.save();

    const remainingPending = await DonationRequest.countDocuments({
      donation: requestDoc.donation,
      status: "Pending"
    });

    if (remainingPending === 0) {
      await Donation.findOneAndUpdate(
        { _id: requestDoc.donation, status: "Requested" },
        { status: "Available" }
      );
    }

    res.status(200).json({
      message: "Request cancelled successfully.",
      request: requestDoc
    });
  } catch (error) {
    console.error("Cancel request error:", error);
    res.status(500).json({
      message: "Failed to cancel request. Please try again later."
    });
  }
});

// GET: Donor views all requests received for their donations
router.get("/received", protect("donor"), async (req, res) => {
  try {
    const requests = await DonationRequest.find({ donor: req.user.id })
      .populate("donation", "foodName foodType quantity location expiryDate status")
      .populate("ngo", "ngoName email phone location")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    console.error("Fetch received requests error:", error);
    res.status(500).json({
      message: "Failed to fetch incoming requests. Please try again later."
    });
  }
});

// PATCH: Donor accepts a pending request (atomically claims the donation)
router.patch("/:id/accept", protect("donor"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid request ID."
      });
    }

    const requestDoc = await DonationRequest.findOne({
      _id: req.params.id,
      donor: req.user.id
    });

    if (!requestDoc) {
      return res.status(404).json({
        message: "Request not found or you are not authorized."
      });
    }

    if (requestDoc.status !== "Pending") {
      return res.status(400).json({
        message: `Cannot accept a request that is already ${requestDoc.status.toLowerCase()}.`
      });
    }

    const claimedDonation = await Donation.findOneAndUpdate(
      {
        _id: requestDoc.donation,
        donor: req.user.id,
        status: { $in: ["Available", "Requested"] },
        expiryDate: { $gt: new Date() }
      },
      {
        status: "Accepted",
        acceptedBy: requestDoc.ngo
      },
      { returnDocument: "after" }
    );

    if (!claimedDonation) {
      return res.status(409).json({
        message: "This donation is already accepted, completed, or expired."
      });
    }

    const donorNote = req.body?.donorNote
      ? String(req.body.donorNote).trim().slice(0, 500)
      : "";

    requestDoc.status = "Accepted";
    requestDoc.donorNote = donorNote;
    requestDoc.respondedAt = new Date();
    await requestDoc.save();

    // Auto-reject any other pending requests for this donation to avoid conflicts
    await DonationRequest.updateMany(
      {
        donation: requestDoc.donation,
        _id: { $ne: requestDoc._id },
        status: "Pending"
      },
      {
        status: "Rejected",
        donorNote: "Another NGO request was accepted for this donation.",
        respondedAt: new Date()
      }
    );

    const populated = await DonationRequest.findById(requestDoc._id)
      .populate("donation", "foodName foodType quantity location expiryDate status")
      .populate("ngo", "ngoName email phone location");

    res.status(200).json({
      message: "Request accepted! Other pending requests were automatically closed.",
      request: populated
    });
  } catch (error) {
    console.error("Accept request error:", error);
    res.status(500).json({
      message: "Failed to accept request. Please try again later."
    });
  }
});

// PATCH: Donor rejects a pending request
router.patch("/:id/reject", protect("donor"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid request ID."
      });
    }

    const requestDoc = await DonationRequest.findOne({
      _id: req.params.id,
      donor: req.user.id
    });

    if (!requestDoc) {
      return res.status(404).json({
        message: "Request not found or you are not authorized."
      });
    }

    if (requestDoc.status !== "Pending") {
      return res.status(400).json({
        message: `Cannot reject a request that is already ${requestDoc.status.toLowerCase()}.`
      });
    }

    const donorNote = req.body?.donorNote
      ? String(req.body.donorNote).trim().slice(0, 500)
      : "";

    requestDoc.status = "Rejected";
    requestDoc.donorNote = donorNote;
    requestDoc.respondedAt = new Date();
    await requestDoc.save();

    const remainingPending = await DonationRequest.countDocuments({
      donation: requestDoc.donation,
      status: "Pending"
    });

    if (remainingPending === 0) {
      await Donation.findOneAndUpdate(
        { _id: requestDoc.donation, status: "Requested" },
        { status: "Available" }
      );
    }

    const populated = await DonationRequest.findById(requestDoc._id)
      .populate("donation", "foodName foodType quantity location expiryDate status")
      .populate("ngo", "ngoName email phone location");

    res.status(200).json({
      message: "Request rejected.",
      request: populated
    });
  } catch (error) {
    console.error("Reject request error:", error);
    res.status(500).json({
      message: "Failed to reject request. Please try again later."
    });
  }
});

module.exports = router;
