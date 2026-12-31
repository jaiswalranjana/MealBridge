const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Donation = require("../models/Donation");
const DonationRequest = require("../models/DonationRequest");
const protect = require("../middleware/authMiddleware");
const {
  isExpired,
  isExpiringSoon,
  markExpiredDonations
} = require("../utils/expiryHelper");

const ALLOWED_FOOD_TYPES = [
  "Cooked Food",
  "Raw Food",
  "Packaged Food",
  "Bakery Items",
  "Fruits & Vegetables"
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildFilterQuery = (baseQuery, queryParams) => {
  const filter = { ...baseQuery };

  if (queryParams.search && String(queryParams.search).trim()) {
    const safe = escapeRegex(String(queryParams.search).trim());
    filter.foodName = { $regex: safe, $options: "i" };
  }

  if (
    queryParams.foodType &&
    queryParams.foodType !== "All" &&
    ALLOWED_FOOD_TYPES.includes(queryParams.foodType)
  ) {
    filter.foodType = queryParams.foodType;
  }

  if (queryParams.location && String(queryParams.location).trim()) {
    const safeLoc = escapeRegex(String(queryParams.location).trim());
    filter.location = { $regex: safeLoc, $options: "i" };
  }

  if (
    queryParams.status &&
    queryParams.status !== "All" &&
    ["Available", "Requested", "Accepted", "Completed", "Expired"].includes(
      queryParams.status
    )
  ) {
    filter.status = queryParams.status;
  }

  return filter;
};

const buildSort = (sortParam, defaultSort = { createdAt: -1 }) => {
  if (sortParam === "expiry") return { expiryDate: 1 };
  if (sortParam === "newest") return { createdAt: -1 };
  if (sortParam === "quantity") return { quantity: -1 };
  return defaultSort;
};

const getPagination = (queryParams) => {
  const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(queryParams.limit, 10) || 9)
  );
  return { page, limit, skip: (page - 1) * limit };
};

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

    if (!foodName || !foodType || !quantity || !location || !expiryDate) {
      return res.status(400).json({
        message: "Food name, type, quantity, location, and expiry date are required."
      });
    }

    const trimmedName = String(foodName).trim();
    const trimmedLocation = String(location).trim();
    const trimmedDescription = description ? String(description).trim() : "";

    if (!trimmedName || !trimmedLocation) {
      return res.status(400).json({
        message: "Food name and location cannot be empty."
      });
    }

    if (!ALLOWED_FOOD_TYPES.includes(foodType)) {
      return res.status(400).json({
        message: "Please select a valid food category."
      });
    }

    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a whole number of at least 1 serving."
      });
    }

    const parsedExpiry = new Date(expiryDate);
    if (Number.isNaN(parsedExpiry.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid expiry date and time."
      });
    }

    if (parsedExpiry.getTime() <= Date.now()) {
      return res.status(400).json({
        message: "Expiry date must be in the future."
      });
    }

    const donation = new Donation({
      foodName: trimmedName,
      foodType,
      quantity: parsedQuantity,
      location: trimmedLocation,
      expiryDate: parsedExpiry,
      description: trimmedDescription,
      donor: req.user.id
    });

    const savedDonation = await donation.save();

    res.status(201).json({
      message: "Donation created successfully!",
      donation: savedDonation
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid donation data. Please check your inputs."
      });
    }

    console.error("Create donation error:", error);
    res.status(500).json({
      message: "Failed to create donation. Please try again later."
    });
  }
});


// GET: Fetch donations created by the logged-in donor
router.get("/mine", protect("donor"), async (req, res) => {
  try {
    await markExpiredDonations();

    const filter = buildFilterQuery({ donor: req.user.id }, req.query);
    const sort = buildSort(req.query.sort, { createdAt: -1 });
    const shouldPaginate = req.query.paginate === "true";

    let donations;
    let total = 0;
    let pagination = null;

    if (shouldPaginate) {
      pagination = getPagination(req.query);
      total = await Donation.countDocuments(filter);
      donations = await Donation.find(filter)
        .sort(sort)
        .skip(pagination.skip)
        .limit(pagination.limit);
    } else {
      donations = await Donation.find(filter).sort(sort);
    }

    const enriched = donations.map((doc) => ({
      ...doc.toObject(),
      expiringSoon:
        ["Available", "Requested"].includes(doc.status) && isExpiringSoon(doc)
    }));

    if (shouldPaginate) {
      return res.status(200).json({
        items: enriched,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.max(1, Math.ceil(total / pagination.limit))
      });
    }

    res.status(200).json(enriched);
  } catch (error) {
    console.error("Fetch donor donations error:", error);
    res.status(500).json({
      message: "Failed to fetch your donations. Please try again later."
    });
  }
});


// GET: Fetch available non-expired donations for NGOs
router.get("/available", protect("ngo"), async (req, res) => {
  try {
    await markExpiredDonations();

    const now = new Date();
    const baseFilter = {
      status: { $in: ["Available", "Requested"] },
      expiryDate: { $gt: now }
    };
    const filter = buildFilterQuery(baseFilter, req.query);
    // Keep NGO browse strictly scoped to non-expired open statuses
    if (req.query.status && ["Available", "Requested"].includes(req.query.status)) {
      filter.status = req.query.status;
    } else {
      filter.status = { $in: ["Available", "Requested"] };
    }

    const sort = buildSort(req.query.sort, { expiryDate: 1 });
    const shouldPaginate = req.query.paginate === "true";

    let donations;
    let total = 0;
    let pagination = null;

    if (shouldPaginate) {
      pagination = getPagination(req.query);
      total = await Donation.countDocuments(filter);
      donations = await Donation.find(filter)
        .populate("donor", "organizationName organizationType location phone")
        .sort(sort)
        .skip(pagination.skip)
        .limit(pagination.limit);
    } else {
      donations = await Donation.find(filter)
        .populate("donor", "organizationName organizationType location phone")
        .sort(sort);
    }

    const donationIds = donations.map((d) => d._id);
    const myRequests = await DonationRequest.find({
      ngo: req.user.id,
      donation: { $in: donationIds },
      status: { $in: ["Pending", "Accepted"] }
    }).select("donation status _id");

    const myRequestMap = new Map(
      myRequests.map((r) => [String(r.donation), { id: r._id, status: r.status }])
    );

    const safeDonations = donations.map((doc) => {
      const obj = doc.toObject();
      if (!obj.donor) {
        obj.donor = {
          organizationName: "Legacy Donor",
          organizationType: "Organization",
          location: obj.location,
          phone: "Not available"
        };
      } else {
        delete obj.donor.phone;
      }
      const myReq = myRequestMap.get(String(obj._id));
      obj.myRequestStatus = myReq ? myReq.status : null;
      obj.myRequestId = myReq ? myReq.id : null;
      obj.expiringSoon = isExpiringSoon(doc);
      return obj;
    });

    if (shouldPaginate) {
      return res.status(200).json({
        items: safeDonations,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.max(1, Math.ceil(total / pagination.limit))
      });
    }

    res.status(200).json(safeDonations);
  } catch (error) {
    console.error("Fetch available donations error:", error);
    res.status(500).json({
      message: "Failed to fetch available donations. Please try again later."
    });
  }
});


// GET: Fetch all donations (general feed, excludes sensitive donor credentials)
router.get("/", async (req, res) => {
  try {
    await markExpiredDonations();

    const donations = await Donation.find()
      .populate("donor", "organizationName organizationType location")
      .sort({ createdAt: -1 });

    res.status(200).json(donations);
  } catch (error) {
    console.error("Fetch donations error:", error);
    res.status(500).json({
      message: "Failed to fetch donations. Please try again later."
    });
  }
});


// GET: Fetch a single donation by ID with donor details
router.get("/:id", protect(["donor", "ngo"]), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID."
      });
    }

    await markExpiredDonations();

    const donation = await Donation.findById(req.params.id)
      .populate("donor", "organizationName organizationType location phone email")
      .populate("acceptedBy", "ngoName location phone");

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found."
      });
    }

    const obj = donation.toObject();
    if (!obj.donor) {
      obj.donor = {
        organizationName: "Legacy Donor",
        organizationType: "Organization",
        location: obj.location,
        phone: "Not available"
      };
    }

    obj.expiringSoon =
      ["Available", "Requested"].includes(obj.status) && isExpiringSoon(donation);

    if (req.user.role === "ngo") {
      const myReq = await DonationRequest.findOne({
        donation: donation._id,
        ngo: req.user.id,
        status: { $in: ["Pending", "Accepted", "Completed"] }
      }).select("_id status pickupTime message donorNote createdAt");

      obj.myRequest = myReq || null;
      // Only expose donor phone/email to NGO once their request is accepted/completed
      if (!myReq || !["Accepted", "Completed"].includes(myReq.status)) {
        delete obj.donor.email;
        delete obj.donor.phone;
      }
    } else if (req.user.role === "donor") {
      const isOwner =
        donation.donor && String(donation.donor._id) === String(req.user.id);
      if (!isOwner) {
        return res.status(403).json({
          message: "You can only view full details for your own donations."
        });
      }
      obj.pendingRequestCount = await DonationRequest.countDocuments({
        donation: donation._id,
        status: "Pending"
      });
    }

    res.status(200).json(obj);
  } catch (error) {
    console.error("Fetch donation details error:", error);
    res.status(500).json({
      message: "Failed to fetch donation details. Please try again later."
    });
  }
});


// PATCH: Mark an accepted donation as completed (Only donation owner)
router.patch("/:id/complete", protect("donor"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID."
      });
    }

    const completedAt = new Date();
    const updatedDonation = await Donation.findOneAndUpdate(
      {
        _id: req.params.id,
        donor: req.user.id,
        status: "Accepted"
      },
      {
        status: "Completed",
        completedAt
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedDonation) {
      return res.status(404).json({
        message: "Accepted donation not found or you are not the owner."
      });
    }

    await DonationRequest.updateMany(
      {
        donation: updatedDonation._id,
        status: "Accepted"
      },
      {
        status: "Completed",
        completedAt
      }
    );

    res.status(200).json({
      message: "Donation marked as collected/completed!",
      donation: updatedDonation
    });
  } catch (error) {
    console.error("Complete donation error:", error);
    res.status(500).json({
      message: "Failed to complete donation. Please try again later."
    });
  }
});


// PATCH: Update status (Only donation owner)
router.patch("/:id/status", protect("donor"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID."
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "Available",
      "Requested",
      "Accepted",
      "Completed",
      "Expired"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid donation status"
      });
    }

    const existing = await Donation.findOne({
      _id: req.params.id,
      donor: req.user.id
    });

    if (!existing) {
      return res.status(404).json({
        message: "Donation not found or you are not the owner."
      });
    }

    if (
      (existing.status === "Expired" || isExpired(existing)) &&
      status !== "Expired"
    ) {
      if (existing.status !== "Expired") {
        existing.status = "Expired";
        await existing.save();
      }
      return res.status(400).json({
        message: "Expired donations cannot be reopened or updated."
      });
    }

    existing.status = status;
    const updatedDonation = await existing.save();

    res.status(200).json({
      message: "Donation status updated successfully!",
      donation: updatedDonation
    });
  } catch (error) {
    console.error("Update donation status error:", error);
    res.status(500).json({
      message: "Failed to update donation status. Please try again later."
    });
  }
});


// DELETE: Remove donation (Only donation owner)
router.delete("/:id", protect("donor"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID."
      });
    }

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
    console.error("Delete donation error:", error);
    res.status(500).json({
      message: "Failed to delete donation. Please try again later."
    });
  }
});

module.exports = router;
