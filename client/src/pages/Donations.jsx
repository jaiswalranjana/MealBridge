
import { useEffect, useState } from "react";
import api from "../api/api";
import {
  Package,
  MapPin,
  Clock,
  Trash2,
  RefreshCw
} from "lucide-react";
import FeedbackBanner from "../components/FeedbackBanner";

function Donations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const fetchDonations = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await api.get("/donations/mine", {
        authRole: "donor"
      });

      setDonations(response.data);
    } catch (error) {
      console.error("Error fetching donations:", error);
      setFeedback({
        type: "error",
        message: error.response?.data?.message || "Unable to fetch donations."
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadDonations = async () => {
      try {
        const response = await api.get("/donations/mine", {
          authRole: "donor"
        });

        if (!ignore) {
          setDonations(response.data);
        }
      } catch (error) {
        console.error("Error fetching donations:", error);
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message || "Unable to fetch donations."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDonations();

    return () => {
      ignore = true;
    };
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this donation?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/donations/${id}`, { authRole: "donor" });

      setDonations((prev) =>
        prev.filter((donation) => donation._id !== id)
      );
      setFeedback({
        type: "success",
        message: "Donation deleted successfully."
      });

    } catch (error) {
      console.error("Delete error:", error);
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to delete donation."
      });
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const response = await api.patch(
        `/donations/${id}/status`,
        { status: newStatus },
        { authRole: "donor" }
      );

      setDonations((prev) =>
        prev.map((donation) =>
          donation._id === id
            ? response.data.donation
            : donation
        )
      );

      setFeedback({
        type: "success",
        message: "Donation status updated successfully."
      });

    } catch (error) {
      console.error("Status update error:", error);
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to update donation status."
      });
    }
  };

  return (
    <div className="donations-page">
      <div className="donations-heading">
        <div>
          <h1>Food Donations</h1>
          <p>Manage and track all available food donations.</p>
        </div>

        <button className="refresh-btn" onClick={fetchDonations}>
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
        <span>{donations.length} Total Donations</span>
      </div>

      {loading ? (
        <p className="loading-text">Loading donations...</p>
      ) : donations.length === 0 ? (
        <div className="no-donations">
          <Package size={40} />
          <h3>No donations available</h3>
          <p>Add your first food donation to get started.</p>
        </div>
      ) : (
        <div className="donations-grid">
          {donations.map((donation) => (
            <div className="donation-card" key={donation._id}>
              <div className="donation-card-top">
                <span className="food-type">
                  {donation.foodType}
                </span>

                <span className={`status ${donation.status.toLowerCase()}`}>
                  {donation.status}
                </span>
              </div>

              <h2>{donation.foodName}</h2>

              <p className="donation-quantity">
                {donation.quantity} servings
              </p>

              <div className="donation-detail">
                <MapPin size={16} />
                <span>{donation.location}</span>
              </div>

              <div className="donation-detail">
                <Clock size={16} />
                <span>
                  Deadline: {new Date(donation.expiryDate).toLocaleString()}
                </span>
              </div>

              {donation.description && (
                <p className="donation-description">
                  {donation.description}
                </p>
              )}

              <div className="status-update">
                <label>Update Status</label>

                <select
                  value={donation.status}
                  onChange={(e) =>
                    handleStatusUpdate(donation._id, e.target.value)
                  }
                >
                  <option value="Available">Available</option>
                  <option value="Requested">Requested</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <button
                className="delete-btn"
                onClick={() => handleDelete(donation._id)}
              >
                <Trash2 size={16} /> Delete Donation
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Donations;
