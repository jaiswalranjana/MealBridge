const Donation = require("../models/Donation");
const DonationRequest = require("../models/DonationRequest");

const DEFAULT_EXPIRING_SOON_HOURS = 6;

const isExpired = (donation) => {
  if (!donation?.expiryDate) return false;
  return new Date(donation.expiryDate).getTime() <= Date.now();
};

const isExpiringSoon = (donation, hours = DEFAULT_EXPIRING_SOON_HOURS) => {
  if (!donation?.expiryDate) return false;
  const expiryMs = new Date(donation.expiryDate).getTime();
  const nowMs = Date.now();
  const thresholdMs = nowMs + hours * 60 * 60 * 1000;
  return expiryMs > nowMs && expiryMs <= thresholdMs;
};

/**
 * Marks past-deadline Available or Requested donations as Expired
 * and closes any still-pending NGO requests attached to them.
 */
const markExpiredDonations = async () => {
  const now = new Date();

  const expiredDocs = await Donation.find({
    status: { $in: ["Available", "Requested"] },
    expiryDate: { $lte: now }
  }).select("_id");

  if (expiredDocs.length === 0) {
    return 0;
  }

  const expiredIds = expiredDocs.map((doc) => doc._id);

  const result = await Donation.updateMany(
    { _id: { $in: expiredIds } },
    { status: "Expired" }
  );

  await DonationRequest.updateMany(
    {
      donation: { $in: expiredIds },
      status: "Pending"
    },
    {
      status: "Rejected",
      donorNote: "This donation expired before the request was accepted.",
      respondedAt: now
    }
  );

  return result.modifiedCount || 0;
};

module.exports = {
  DEFAULT_EXPIRING_SOON_HOURS,
  isExpired,
  isExpiringSoon,
  markExpiredDonations
};
