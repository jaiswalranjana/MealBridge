import { useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Check,
  X,
  CheckCheck
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import LoadingSkeleton from "../components/LoadingSkeleton";
import api from "../api/api";

const STATUS_TABS = ["All", "Pending", "Accepted", "Completed", "Rejected", "Cancelled"];

function DonorRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await api.get("/requests/received", {
        authRole: "donor"
      });
      setRequests(response.data);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to load incoming requests."
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadRequests = async () => {
      try {
        const response = await api.get("/requests/received", {
          authRole: "donor"
        });
        if (!ignore) {
          setRequests(response.data);
        }
      } catch (error) {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load incoming requests."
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

  const handleAction = async (requestItem, action) => {
    setBusyId(requestItem._id);
    setFeedback(null);
    try {
      if (action === "accept") {
        await api.patch(
          `/requests/${requestItem._id}/accept`,
          {},
          { authRole: "donor" }
        );
        setFeedback({
          type: "success",
          message:
            "Request accepted! Any other pending requests for this donation were automatically rejected."
        });
      } else if (action === "reject") {
        await api.patch(
          `/requests/${requestItem._id}/reject`,
          {},
          { authRole: "donor" }
        );
        setFeedback({
          type: "info",
          message: "Request rejected."
        });
      } else if (action === "complete" && requestItem.donation?._id) {
        await api.patch(
          `/donations/${requestItem.donation._id}/complete`,
          {},
          { authRole: "donor" }
        );
        setFeedback({
          type: "success",
          message: "Donation marked as collected/completed!"
        });
      }

      await fetchRequests();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to complete this action."
      });
    } finally {
      setBusyId(null);
    }
  };

  const filteredRequests =
    activeTab === "All"
      ? requests
      : requests.filter((req) => req.status === activeTab);

  return (
    <div className="app-layout">
      <Sidebar role="donor" />

      <main className="main-content">
        <Navbar
          role="donor"
          title="NGO Requests"
          subtitle="Review incoming pickup requests and coordinate collections."
        />

        <section className="donations-page">
          <div className="donations-heading">
            <div>
              <h1>Incoming NGO Requests</h1>
              <p>Accept or reject requests for your surplus food donations.</p>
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
                  ? "Requests from NGOs for your donations will appear here."
                  : `You have no ${activeTab.toLowerCase()} requests right now.`}
              </p>
            </div>
          ) : (
            <div className="donations-grid">
              {filteredRequests.map((reqItem) => {
                const donation = reqItem.donation;
                const ngo = reqItem.ngo;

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

                    <h2>{donation?.foodName || "Removed Donation"}</h2>
                    <p className="donation-quantity">
                      {donation?.quantity ? `${donation.quantity} servings` : "—"}
                    </p>

                    <div className="ngo-info-box">
                      <div className="donation-detail">
                        <Building2 size={15} />
                        <strong>{ngo?.ngoName || "NGO Partner"}</strong>
                      </div>
                      {ngo?.email && (
                        <div className="donation-detail">
                          <Mail size={15} />
                          <span>{ngo.email}</span>
                        </div>
                      )}
                      {ngo?.phone && (
                        <div className="donation-detail">
                          <Phone size={15} />
                          <span>{ngo.phone}</span>
                        </div>
                      )}
                      {ngo?.location && (
                        <div className="donation-detail">
                          <MapPin size={15} />
                          <span>{ngo.location}</span>
                        </div>
                      )}
                    </div>

                    {reqItem.pickupTime && (
                      <div className="donation-detail">
                        <Clock size={15} />
                        <span>
                          Preferred Pickup:{" "}
                          {new Date(reqItem.pickupTime).toLocaleString()}
                        </span>
                      </div>
                    )}

                    {reqItem.message && (
                      <p className="donation-description">
                        <strong>NGO note:</strong> {reqItem.message}
                      </p>
                    )}

                    {reqItem.donorNote && (
                      <p className="request-donor-note">
                        <strong>Note:</strong> {reqItem.donorNote}
                      </p>
                    )}

                    {reqItem.status === "Pending" && (
                      <div className="request-action-row">
                        <button
                          type="button"
                          className="primary-btn accept-btn"
                          disabled={busyId === reqItem._id}
                          onClick={() => handleAction(reqItem, "accept")}
                        >
                          <Check size={15} /> Accept
                        </button>
                        <button
                          type="button"
                          className="reject-btn"
                          disabled={busyId === reqItem._id}
                          onClick={() => handleAction(reqItem, "reject")}
                        >
                          <X size={15} /> Reject
                        </button>
                      </div>
                    )}

                    {reqItem.status === "Accepted" && donation && (
                      <button
                        type="button"
                        className="primary-btn request-btn"
                        disabled={busyId === reqItem._id}
                        onClick={() => handleAction(reqItem, "complete")}
                      >
                        <CheckCheck size={16} /> Mark Collected / Completed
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

export default DonorRequests;
