import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  MapPin,
  Clock,
  RefreshCw,
  Building2,
  Send,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import RequestModal from "../components/RequestModal";
import SearchFilterBar from "../components/SearchFilterBar";
import PaginationControls from "../components/PaginationControls";
import LoadingSkeleton from "../components/LoadingSkeleton";
import api from "../api/api";

const DEFAULT_FILTERS = {
  search: "",
  location: "",
  foodType: "All",
  status: "All",
  sort: "expiry"
};

const NGO_STATUS_OPTIONS = ["All", "Available", "Requested"];

function NGOAvailableDonations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [requestingId, setRequestingId] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);

  const loadAvailable = useCallback(async (activeFilters, activePage) => {
    setLoading(true);
    try {
      const response = await api.get("/donations/available", {
        authRole: "ngo",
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
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to load available donations."
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAvailable(filters, page);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, page, loadAvailable]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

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
              onClick={() => loadAvailable(filters, page)}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <SearchFilterBar
            filters={filters}
            statusOptions={NGO_STATUS_OPTIONS}
            onChange={handleFilterChange}
            onReset={handleReset}
          />

          <div className="donations-count">
            <Package size={20} />
            <span>
              {total} Active Listing{total === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <LoadingSkeleton count={6} />
          ) : donations.length === 0 ? (
            <div className="no-donations">
              <Package size={40} />
              <h3>No matching donations found</h3>
              <p>Try resetting filters or check back later for new listings.</p>
            </div>
          ) : (
            <>
              <div className="donations-grid">
                {donations.map((donation) => {
                  const alreadyRequested = Boolean(donation.myRequestStatus);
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

              <PaginationControls
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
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
