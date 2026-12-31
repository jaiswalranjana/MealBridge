import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  MapPin,
  Clock,
  RefreshCw,
  Building2,
  Send,
  CheckCircle2
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import RequestModal from "../components/RequestModal";
import api from "../api/api";

function NGOAvailableDonations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [requestingId, setRequestingId] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);

  const fetchAvailable = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await api.get("/donations/available", {
        authRole: "ngo"
      });
      setDonations(response.data);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to load available donations."
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadAvailable = async () => {
      try {
        const response = await api.get("/donations/available", {
          authRole: "ngo"
        });
        if (!ignore) {
          setDonations(response.data);
        }
      } catch (error) {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load available donations."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadAvailable();
    return () => {
      ignore = true;
    };
  }, []);

  const handleRequestSubmit = async ({ donationId, message, pickupTime }) => {
    setRequestingId(donationId);
    setFeedback(null);
    try {
      const response = await api.post(
        "/requests",
        { donationId, message, pickupTime },
        { authRole: "ngo" }
      );
      setDonations((prev) =>
        prev.map((item) =>
          item._id === donationId
            ? {
                ...item,
                status: "Requested",
                myRequestStatus: "Pending",
                myRequestId: response.data.request?._id || item.myRequestId
              }
            : item
        )
      );
      setSelectedDonation(null);
      setFeedback({
        type: "success",
        message: "Request sent to the donor! Track it in My Requests."
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to send request for this donation."
      });
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar role="ngo" />

      <main className="main-content">
        <Navbar
          role="ngo"
          title="Available Food Donations"
          subtitle="Browse active surplus food listings and send pickup requests."
        />

        <section className="donations-page">
          <div className="donations-heading">
            <div>
              <h1>Available Donations</h1>
              <p>Only non-expired food listings appear here.</p>
            </div>

            <button
              type="button"
              className="refresh-btn"
              onClick={fetchAvailable}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="donations-count">
            <Package size={20} />
            <span>{donations.length} Active Listings</span>
          </div>

          {loading ? (
            <p className="loading-text">Loading available donations...</p>
          ) : donations.length === 0 ? (
            <div className="no-donations">
              <Package size={40} />
              <h3>No available donations right now</h3>
              <p>Please check back later for new surplus food listings.</p>
            </div>
          ) : (
            <div className="donations-grid">
              {donations.map((donation) => {
                const alreadyRequested = Boolean(donation.myRequestStatus);
                return (
                  <div className="donation-card" key={donation._id}>
                    <div className="donation-card-top">
                      <span className="food-type">{donation.foodType}</span>
                      <span
                        className={`status ${donation.status.toLowerCase()}`}
                      >
                        {donation.status}
                      </span>
                    </div>

                    <h2>{donation.foodName}</h2>
                    <p className="donation-quantity">
                      {donation.quantity} servings
                    </p>

                    <button
                      type="button"
                      className="view-details-link"
                      onClick={() => navigate(`/donations/${donation._id}`)}
                    >
                      View full details &amp; safety notes
                    </button>

                    <div className="donation-detail">
                      <Building2 size={16} />
                      <span>
                        {donation.donor?.organizationName || "Legacy Donor"}
                      </span>
                    </div>

                    <div className="donation-detail">
                      <MapPin size={16} />
                      <span>{donation.location}</span>
                    </div>

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>
                        Pickup by:{" "}
                        {new Date(donation.expiryDate).toLocaleString()}
                      </span>
                    </div>

                    {donation.description && (
                      <p className="donation-description">
                        {donation.description}
                      </p>
                    )}

                    {alreadyRequested ? (
                      <div className="requested-indicator">
                        <CheckCircle2 size={16} />
                        <span>Request {donation.myRequestStatus}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="primary-btn request-btn"
                        disabled={requestingId === donation._id}
                        onClick={() => setSelectedDonation(donation)}
                      >
                        <Send size={15} />
                        Request Donation
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <RequestModal
        donation={selectedDonation}
        submitting={Boolean(requestingId)}
        onClose={() => setSelectedDonation(null)}
        onSubmit={handleRequestSubmit}
      />
    </div>
  );
}

export default NGOAvailableDonations;
