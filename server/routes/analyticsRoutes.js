const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Donation = require("../models/Donation");
const DonationRequest = require("../models/DonationRequest");
const Donor = require("../models/Donor");
const NGO = require("../models/NGO");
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

// GET: Platform-wide real impact analytics (servings & donation counts only)
router.get("/impact", protect(["donor", "ngo"]), async (req, res) => {
  try {
    await markExpiredDonations();

    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalsAgg,
      completedAgg,
      donorCount,
      ngoCount,
      activeNgoIds,
      monthlyRaw,
      categoryRaw,
      ngoParticipationRaw
    ] = await Promise.all([
      Donation.aggregate([
        {
          $group: {
            _id: null,
            totalDonations: { $sum: 1 },
            totalServingsDonated: { $sum: "$quantity" }
          }
        }
      ]),
      Donation.aggregate([
        { $match: { status: "Completed" } },
        {
          $group: {
            _id: null,
            completedDonations: { $sum: 1 },
            totalServingsRedistributed: { $sum: "$quantity" }
          }
        }
      ]),
      Donor.countDocuments(),
      NGO.countDocuments(),
      DonationRequest.distinct("ngo"),
      Donation.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" }
            },
            donatedServings: { $sum: "$quantity" },
            redistributedServings: {
              $sum: {
                $cond: [{ $eq: ["$status", "Completed"] }, "$quantity", 0]
              }
            },
            donationsCount: { $sum: 1 }
          }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]),
      Donation.aggregate([
        {
          $group: {
            _id: "$foodType",
            count: { $sum: 1 },
            servings: { $sum: "$quantity" }
          }
        },
        { $sort: { servings: -1 } }
      ]),
      DonationRequest.aggregate([
        {
          $lookup: {
            from: "donations",
            localField: "donation",
            foreignField: "_id",
            as: "donationDoc"
          }
        },
        { $unwind: { path: "$donationDoc", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: "$ngo",
            totalRequests: { $sum: 1 },
            completedCount: {
              $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] }
            },
            servingsCollected: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Completed"] },
                  { $ifNull: ["$donationDoc.quantity", 0] },
                  0
                ]
              }
            }
          }
        },
        { $sort: { completedCount: -1, totalRequests: -1 } },
        { $limit: 6 },
        {
          $lookup: {
            from: "ngos",
            localField: "_id",
            foreignField: "_id",
            as: "ngoDoc"
          }
        },
        { $unwind: { path: "$ngoDoc", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            ngoName: { $ifNull: ["$ngoDoc.ngoName", "NGO Partner"] },
            totalRequests: 1,
            completedCount: 1,
            servingsCollected: 1
          }
        }
      ])
    ]);

    // Build continuous 6-month series so empty months still appear as 0
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const monthlyLookup = new Map(
      monthlyRaw.map((row) => [
        `${row._id.year}-${row._id.month}`,
        row
      ])
    );

    const monthlyTrends = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const match = monthlyLookup.get(key);
      monthlyTrends.push({
        label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
        donatedServings: match?.donatedServings || 0,
        redistributedServings: match?.redistributedServings || 0,
        donationsCount: match?.donationsCount || 0
      });
    }

    res.status(200).json({
      summary: {
        totalDonations: totalsAgg[0]?.totalDonations || 0,
        totalServingsDonated: totalsAgg[0]?.totalServingsDonated || 0,
        completedDonations: completedAgg[0]?.completedDonations || 0,
        totalServingsRedistributed:
          completedAgg[0]?.totalServingsRedistributed || 0,
        registeredDonors: donorCount,
        registeredNGOs: ngoCount,
        participatingNGOs: activeNgoIds.length
      },
      monthlyTrends,
      categoryDistribution: categoryRaw.map((row) => ({
        category: row._id,
        count: row.count,
        servings: row.servings
      })),
      ngoParticipation: ngoParticipationRaw
    });
  } catch (error) {
    console.error("Impact analytics error:", error);
    res.status(500).json({
      message: "Failed to load impact analytics."
    });
  }
});

module.exports = router;
