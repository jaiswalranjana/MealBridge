const mongoose = require("mongoose");

const donationRequestSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
      index: true
    },

    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NGO",
      required: true,
      index: true
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donor",
      required: true,
      index: true
    },

    message: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500
    },

    pickupTime: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected", "Completed", "Cancelled"],
      default: "Pending",
      index: true
    },

    donorNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500
    },

    respondedAt: {
      type: Date,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent the same NGO from creating duplicate active requests for one donation
donationRequestSchema.index(
  { donation: 1, ngo: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["Pending", "Accepted"] } }
  }
);

module.exports = mongoose.model("DonationRequest", donationRequestSchema);
