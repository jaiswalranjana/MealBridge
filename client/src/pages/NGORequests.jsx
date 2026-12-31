import { useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  MapPin,
  Clock,
  Building2,
  Phone,
  XCircle
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import LoadingSkeleton from "../components/LoadingSkeleton";
import api from "../api/api";

const STATUS_TABS = ["All", "Pending", "Accepted", "Completed", "Rejected", "Cancelled"];

function NGORequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [feedback, setFeedback] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await api.get("/requests/mine", { authRole: "ngo" });
      setRequests(response.data);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to load your requests."
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadRequests = async () => {
      try {
        const response = await api.get("/requests/mine", { authRole: "ngo" });
        if (!ignore) {
          setRequests(response.data);
        }
      } catch (error) {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message || "Unable to load your requests."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadRequests();
    return () => {
      ignore = true;
    };
  }, []);

  const handleCancel = async (requestId) => {
    const confirmed = window.confirm(
      "Cancel this pending food request?"
    );
    if (!confirmed) return;

    setCancellingId(requestId);
    setFeedback(null);
    try {
      await api.patch(`/requests/${requestId}/cancel`, {}, { authRole: "ngo" });
      setRequests((prev) =>
        prev.map((item) =>
          item._id === requestId ? { ...item, status: "Cancelled" } : item
        )
      );
      setFeedback({
        type: "success",
        message: "Request cancelled successfully."
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to cancel this request."
      });
    } finally {
      setCancellingId(null);
    }
  };

  const filteredRequests =
    activeTab === "All"
      ? requests
      : requests.filter((req) => req.status === activeTab);

  return (
    <div className="app-layout">
      <Sidebar role="ngo" />

      <main className="main-content">
        <Navbar
          role="ngo"
          title="My Food Requests"
          subtitle="Track request approvals and coordinate pickups with donors."
        />

        <section className="donations-page">
          <div className="donations-heading">
            <div>
              <h1>My Requests</h1>
              <p>{requests.length} total requests submitted by your NGO.</p>
            </div>
            <button
              type="button"
              className="refresh-btn"
              onClick={fetchRequests}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="status-tabs">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSkeleton count={3} />
          ) : filteredRequests.length === 0 ? (
            <div className="no-donations">
              <ClipboardList size={40} />
              <h3>No requests found</h3>
              <p>
                {activeTab === "All"
                  ? "Browse available donations to send your first request."
                  : `You have no ${activeTab.toLowerCase()} requests right now.`}
              </p>
            </div>
          ) : (
            <div className="donations-grid">
              {filteredRequests.map((reqItem) => {
                const donation = reqItem.donation;
                const donor = reqItem.donor;

                return (
                  <div className="donation-card" key={reqItem._id}>
                    <div className="donation-card-top">
                      <span className="food-type">
                        {donation?.foodType || "Donation"}
                      </span>
                      <span
                        className={`status ${reqItem.status.toLowerCase()}`}
                      >
                        {reqItem.status}
                      </span>
                    </div>

                    <h2>{donation?.foodName || "Unavailable Donation"}</h2>
                    <p className="donation-quantity">
                      {donation?.quantity ? `${donation.quantity} servings` : "—"}
                    </p>

                    <div className="donation-detail">
                      <Building2 size={16} />
                      <span>{donor?.organizationName || "Donor Organization"}</span>
                    </div>

                    {donation?.location && (
                      <div className="donation-detail">
                        <MapPin size={16} />
                        <span>{donation.location}</span>
                      </div>
                    )}

                    {reqItem.status === "Accepted" && donor?.phone && (
                      <div className="donation-detail">
                        <Phone size={16} />
                        <span>Donor Contact: {donor.phone}</span>
                      </div>
                    )}

                    <div className="donation-detail">
                      <Clock size={16} />
                      <span>
                        Requested: {new Date(reqItem.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {reqItem.pickupTime && (
                      <div className="donation-detail">
                        <Clock size={16} />
                        <span>
                          Preferred Pickup:{" "}
                          {new Date(reqItem.pickupTime).toLocaleString()}
                        </span>
                      </div>
                    )}

                    {reqItem.message && (
                      <p className="donation-description">
                        <strong>Your note:</strong> {reqItem.message}
                      </p>
                    )}

                    {reqItem.donorNote && (
                      <p className="request-donor-note">
                        <strong>Donor note:</strong> {reqItem.donorNote}
                      </p>
                    )}

                    {reqItem.status === "Pending" && (
                      <button
                        type="button"
                        className="delete-btn"
                        disabled={cancellingId === reqItem._id}
                        onClick={() => handleCancel(reqItem._id)}
                      >
                        <XCircle size={16} />
                        {cancellingId === reqItem._id
                          ? "Cancelling..."
                          : "Cancel Request"}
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

export default NGORequests;
