const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Donation = require("../models/Donation");
const DonationRequest = require("../models/DonationRequest");
const protect = require("../middleware/authMiddleware");
const {
  DEFAULT_EXPIRING_SOON_HOURS,
  markExpiredDonations
} = require("../utils/expiryHelper");

// GET: Donor dashboard summary stats, recent donations, and expiry alerts
router.get("/donor-dashboard", protect("donor"), async (req, res) => {
  try {
    await markExpiredDonations();

    const donorId = req.user.id;
    const now = new Date();
    const soonThreshold = new Date(
      now.getTime() + DEFAULT_EXPIRING_SOON_HOURS * 60 * 60 * 1000
    );

    const [
      totalDonations,
      availableDonations,
      completedDonations,
      expiredDonations,
      pendingRequests,
      rejectedRequests,
      recentDonations,
      expiryAlerts,
      servingsAgg
    ] = await Promise.all([
      Donation.countDocuments({ donor: donorId }),
      Donation.countDocuments({
        donor: donorId,
        status: { $in: ["Available", "Requested"] }
      }),
      Donation.countDocuments({ donor: donorId, status: "Completed" }),
      Donation.countDocuments({ donor: donorId, status: "Expired" }),
      DonationRequest.countDocuments({ donor: donorId, status: "Pending" }),
      DonationRequest.countDocuments({ donor: donorId, status: "Rejected" }),
      Donation.find({ donor: donorId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("foodName foodType quantity location status expiryDate createdAt"),
      Donation.find({
        donor: donorId,
        status: { $in: ["Available", "Requested"] },
        expiryDate: { $gt: now, $lte: soonThreshold }
      })
        .sort({ expiryDate: 1 })
        .limit(5)
        .select("foodName quantity location status expiryDate"),
      Donation.aggregate([
        {
          $match: {
            donor: mongoose.Types.ObjectId.createFromHexString(donorId)
          }
        },
        {
          $group: {
            _id: "$status",
            servings: { $sum: "$quantity" }
          }
        }
      ])
    ]);

    const servingsByStatus = servingsAgg.reduce((acc, row) => {
      acc[row._id] = row.servings;
      return acc;
    }, {});

    res.status(200).json({
      stats: {
        totalDonations,
        availableDonations,
        completedDonations,
        expiredDonations,
        pendingRequests,
        rejectedRequests,
        expiringSoonCount: expiryAlerts.length,
        availableServings:
          (servingsByStatus.Available || 0) + (servingsByStatus.Requested || 0),
        completedServings: servingsByStatus.Completed || 0
      },
      recentDonations,
      expiryAlerts
    });
  } catch (error) {
    console.error("Donor dashboard stats error:", error);
    res.status(500).json({
      message: "Failed to load donor dashboard statistics."
    });
  }
});

// GET: NGO dashboard summary stats, available listings, and recent requests
router.get("/ngo-dashboard", protect("ngo"), async (req, res) => {
  try {
    await markExpiredDonations();

    const ngoId = req.user.id;
    const now = new Date();
    const soonThreshold = new Date(
      now.getTime() + DEFAULT_EXPIRING_SOON_HOURS * 60 * 60 * 1000
    );

    const [
      availableCount,
      availableServingsAgg,
      requestedCount,
      acceptedCount,
      completedCount,
      expiringSoonDonations,
      recentRequests
    ] = await Promise.all([
      Donation.countDocuments({
        status: { $in: ["Available", "Requested"] },
        expiryDate: { $gt: now }
      }),
      Donation.aggregate([
        {
          $match: {
            status: { $in: ["Available", "Requested"] },
            expiryDate: { $gt: now }
          }
        },
        { $group: { _id: null, servings: { $sum: "$quantity" } } }
      ]),
      DonationRequest.countDocuments({ ngo: ngoId, status: "Pending" }),
      DonationRequest.countDocuments({ ngo: ngoId, status: "Accepted" }),
      DonationRequest.countDocuments({ ngo: ngoId, status: "Completed" }),
      Donation.find({
        status: { $in: ["Available", "Requested"] },
        expiryDate: { $gt: now, $lte: soonThreshold }
      })
        .sort({ expiryDate: 1 })
        .limit(5)
        .select("foodName quantity location status expiryDate"),
      DonationRequest.find({ ngo: ngoId })
        .populate("donation", "foodName quantity location expiryDate status")
        .populate("donor", "organizationName")
        .sort({ updatedAt: -1 })
        .limit(5)
    ]);

    res.status(200).json({
      stats: {
        availableDonations: availableCount,
        availableServings: availableServingsAgg[0]?.servings || 0,
        pendingRequests: requestedCount,
        acceptedRequests: acceptedCount,
        completedCollections: completedCount,
        expiringSoonCount: expiringSoonDonations.length
      },
      expiringSoonDonations,
      recentRequests
    });
  } catch (error) {
    console.error("NGO dashboard stats error:", error);
    res.status(500).json({
      message: "Failed to load NGO dashboard statistics."
    });
  }
});

module.exports = router;
