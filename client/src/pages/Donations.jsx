import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import {
  Package,
  MapPin,
  Clock,
  Trash2,
  RefreshCw,
  CheckCheck,
  ClipboardList,
  PlusCircle
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";

function Donations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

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

    setBusyId(id);
    setFeedback(null);
    try {
      await api.delete(`/donations/${id}`, { authRole: "donor" });
      setDonations((prev) => prev.filter((donation) => donation._id !== id));
      setFeedback({
        type: "success",
        message: "Donation deleted successfully."
      });
    } catch (error) {
      console.error("Delete error:", error);
      setFeedback({
        type: "error",
        message: error.response?.data?.message || "Unable to delete donation."
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (id) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const response = await api.patch(
        `/donations/${id}/complete`,
        {},
        { authRole: "donor" }
      );
      setDonations((prev) =>
        prev.map((donation) =>
          donation._id === id ? response.data.donation : donation
        )
      );
      setFeedback({
        type: "success",
        message: "Donation marked as collected/completed!"
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to complete donation."
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar role="donor" />

      <main className="main-content">
        <Navbar
          role="donor"
          title="My Food Donations"
          subtitle="Manage your surplus food listings and track NGO handoffs."
        />

        <section className="donations-page">
          <div className="donations-heading">
            <div>
              <h1>My Donations</h1>
              <p>
                Statuses update automatically through the NGO request workflow.
              </p>
            </div>

            <div className="home-nav-actions">
              <button
                type="button"
                className="refresh-btn"
                onClick={fetchDonations}
              >
                <RefreshCw size={16} /> Refresh
              </button>
              <button
                type="button"
                className="primary-btn modal-submit-btn"
                onClick={() => navigate("/add-donation")}
              >
                <PlusCircle size={16} /> Add Donation
              </button>
            </div>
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
              <h3>No donations yet</h3>
              <p>Add your first food donation to get started.</p>
            </div>
          ) : (
            <div className="donations-grid">
              {donations.map((donation) => {
                const canDelete = !["Accepted", "Completed"].includes(
                  donation.status
                );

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

                    {donation.status === "Requested" && (
                      <button
                        type="button"
                        className="primary-btn request-btn"
                        onClick={() => navigate("/donor/requests")}
                      >
                        <ClipboardList size={16} /> Review NGO Requests
                      </button>
                    )}

                    {donation.status === "Accepted" && (
                      <button
                        type="button"
                        className="primary-btn request-btn"
                        disabled={busyId === donation._id}
                        onClick={() => handleComplete(donation._id)}
                      >
                        <CheckCheck size={16} />
                        {busyId === donation._id
                          ? "Updating..."
                          : "Mark Collected / Completed"}
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        className="delete-btn"
                        disabled={busyId === donation._id}
                        onClick={() => handleDelete(donation._id)}
                      >
                        <Trash2 size={16} /> Delete Donation
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Donations;
