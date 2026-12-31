import { useCallback, useEffect, useState } from "react";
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
  PlusCircle,
  AlertTriangle
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import SearchFilterBar from "../components/SearchFilterBar";
import PaginationControls from "../components/PaginationControls";
import LoadingSkeleton from "../components/LoadingSkeleton";

const DEFAULT_FILTERS = {
  search: "",
  location: "",
  foodType: "All",
  status: "All",
  sort: "newest"
};

const DONOR_STATUS_OPTIONS = [
  "All",
  "Available",
  "Requested",
  "Accepted",
  "Completed",
  "Expired"
];

function Donations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadDonations = useCallback(async (activeFilters, activePage) => {
    setLoading(true);
    try {
      const response = await api.get("/donations/mine", {
        authRole: "donor",
        params: {
          ...activeFilters,
          paginate: true,
          page: activePage,
          limit: 9
        }
      });
      setDonations(response.data.items);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error("Error fetching donations:", error);
      setFeedback({
        type: "error",
        message: error.response?.data?.message || "Unable to fetch donations."
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDonations(filters, page);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, page, loadDonations]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this donation?"
    );
    if (!confirmDelete) return;

    setBusyId(id);
    setFeedback(null);
    try {
      await api.delete(`/donations/${id}`, { authRole: "donor" });
      setFeedback({
        type: "success",
        message: "Donation deleted successfully."
      });
      await loadDonations(filters, page);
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
                onClick={() => loadDonations(filters, page)}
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

          <SearchFilterBar
            filters={filters}
            statusOptions={DONOR_STATUS_OPTIONS}
            onChange={handleFilterChange}
            onReset={handleReset}
          />

          <div className="donations-count">
            <Package size={20} />
            <span>
              {total} Matching Donation{total === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <LoadingSkeleton count={6} />
          ) : donations.length === 0 ? (
            <div className="no-donations">
              <Package size={40} />
              <h3>No matching donations</h3>
              <p>Try clearing your filters or add a new food donation.</p>
            </div>
          ) : (
            <>
              <div className="donations-grid">
                {donations.map((donation) => {
                  const canDelete = !["Accepted", "Completed"].includes(
                    donation.status
                  );

                  return (
                    <div
                      className={`donation-card ${
                        donation.expiringSoon ? "urgent-card" : ""
                      }`}
                      key={donation._id}
                    >
                      <div className="donation-card-top">
                        <span className="food-type">{donation.foodType}</span>
                        <div className="badge-group">
                          {donation.expiringSoon && (
                            <span className="status expiring-soon">
                              <AlertTriangle size={11} /> Soon
                            </span>
                          )}
                          <span
                            className={`status ${donation.status.toLowerCase()}`}
                          >
                            {donation.status}
                          </span>
                        </div>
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
                          Deadline:{" "}
                          {new Date(donation.expiryDate).toLocaleString()}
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

              <PaginationControls
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Donations;
