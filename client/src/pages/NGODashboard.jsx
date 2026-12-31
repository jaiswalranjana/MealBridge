import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  ClipboardList,
  CheckCircle2,
  Clock,
  Utensils,
  AlertTriangle,
  ArrowUpRight
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import FeedbackBanner from "../components/FeedbackBanner";
import api from "../api/api";
import { getExpiryLabel } from "../utils/dateUtils";

const INITIAL_STATS = {
  availableDonations: 0,
  availableServings: 0,
  pendingRequests: 0,
  acceptedRequests: 0,
  completedCollections: 0,
  expiringSoonCount: 0
};

function NGODashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentRequests, setRecentRequests] = useState([]);
  const [expiringSoon, setExpiringSoon] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const response = await api.get("/analytics/ngo-dashboard", {
          authRole: "ngo"
        });
        if (!ignore) {
          setStats(response.data.stats);
          setRecentRequests(response.data.recentRequests);
          setExpiringSoon(response.data.expiringSoonDonations);
        }
      } catch (error) {
        console.error("NGO dashboard error:", error);
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load NGO dashboard statistics."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="app-layout">
      <Sidebar role="ngo" />

      <main className="main-content">
        <Navbar
          role="ngo"
          title="NGO Dashboard"
          subtitle="Discover available food donations and track collections."
        />

        <section className="dashboard-content">
          <div className="page-heading">
            <div>
              <h1>NGO Overview</h1>
              <p>Live food availability and request activity from MealBridge.</p>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate("/ngo/donations")}
            >
              Browse Available Food
            </button>
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="stats-grid">
            <StatCard
              title="Available Donations"
              value={stats.availableDonations}
              subtitle={`${stats.availableServings} servings open`}
              icon={Package}
            />
            <StatCard
              title="Pending Requests"
              value={stats.pendingRequests}
              subtitle="Awaiting donor decision"
              icon={ClipboardList}
            />
            <StatCard
              title="Accepted Requests"
              value={stats.acceptedRequests}
              subtitle="Ready for pickup"
              icon={Utensils}
            />
            <StatCard
              title="Completed Collections"
              value={stats.completedCollections}
              subtitle="Successfully collected"
              icon={CheckCircle2}
            />
          </div>

          <div className="dashboard-panels">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Request Activity</h2>
                  <p>Latest updates on your food requests</p>
                </div>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => navigate("/ngo/requests")}
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              {loading ? (
                <p className="loading-text">Loading recent requests...</p>
              ) : recentRequests.length === 0 ? (
                <div className="empty-state">
                  <ClipboardList size={36} />
                  <h3>No requests yet</h3>
                  <p>Browse available donations to request surplus food.</p>
                </div>
              ) : (
                <div className="recent-donations-list">
                  {recentRequests.map((reqItem) => (
                    <button
                      type="button"
                      className="recent-donation-item clickable-row"
                      key={reqItem._id}
                      onClick={() => navigate("/ngo/requests")}
                    >
                      <div className="recent-donation-icon">
                        <Utensils size={19} />
                      </div>
                      <div className="recent-donation-info">
                        <h3>{reqItem.donation?.foodName || "Donation"}</h3>
                        <p>
                          {reqItem.donor?.organizationName || "Donor"} ·{" "}
                          {reqItem.donation?.quantity || 0} servings
                        </p>
                      </div>
                      <span
                        className={`status ${reqItem.status.toLowerCase()}`}
                      >
                        {reqItem.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="panel alerts-panel">
              <div className="panel-heading">
                <div>
                  <h2>Urgent Food Listings</h2>
                  <p>Expiring within 6 hours</p>
                </div>
                <Clock size={20} />
              </div>

              {loading ? (
                <p className="loading-text">Checking deadlines...</p>
              ) : expiringSoon.length === 0 ? (
                <div className="empty-state">
                  <Clock size={32} />
                  <h3>No urgent listings</h3>
                  <p>No active donations are expiring in the next 6 hours.</p>
                </div>
              ) : (
                <div className="recent-donations-list">
                  {expiringSoon.map((item) => (
                    <button
                      type="button"
                      className="recent-donation-item clickable-row"
                      key={item._id}
                      onClick={() => navigate(`/donations/${item._id}`)}
                    >
                      <div className="recent-donation-icon alert-icon">
                        <AlertTriangle size={18} />
                      </div>
                      <div className="recent-donation-info">
                        <h3>{item.foodName}</h3>
                        <p>
                          {item.quantity} servings ·{" "}
                          {getExpiryLabel(item.expiryDate)}
                        </p>
                      </div>
                      <span className="status expiring-soon">Urgent</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

export default NGODashboard;
