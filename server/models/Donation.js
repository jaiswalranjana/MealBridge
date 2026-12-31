
const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    foodName: {
      type: String,
      required: true,
      trim: true
    },

    donor: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Donor",
  required: true
},
    foodType: {
      type: String,
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    location: {
      type: String,
      required: true
    },

    expiryDate: {
      type: Date,
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Available", "Requested", "Accepted", "Completed", "Expired"],
      default: "Available"
    },

    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NGO",
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);
