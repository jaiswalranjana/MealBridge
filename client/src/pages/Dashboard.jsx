import {
  Package,
  Utensils,
  CheckCircle2,
  ClipboardList,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowUpRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import FeedbackBanner from "../components/FeedbackBanner";
import api from "../api/api";
import { getExpiryLabel } from "../utils/dateUtils";

const INITIAL_STATS = {
  totalDonations: 0,
  availableDonations: 0,
  completedDonations: 0,
  expiredDonations: 0,
  pendingRequests: 0,
  rejectedRequests: 0,
  expiringSoonCount: 0,
  availableServings: 0,
  completedServings: 0
};

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentDonations, setRecentDonations] = useState([]);
  const [expiryAlerts, setExpiryAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const response = await api.get("/analytics/donor-dashboard", {
          authRole: "donor"
        });
        if (!ignore) {
          setStats(response.data.stats);
          setRecentDonations(response.data.recentDonations);
          setExpiryAlerts(response.data.expiryAlerts);
        }
      } catch (error) {
        console.error("Dashboard data error:", error);
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load your dashboard metrics right now."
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
      <Sidebar role="donor" />

      <main className="main-content">
        <Navbar
          role="donor"
          title="Donor Dashboard"
          subtitle="Track your surplus food listings and NGO requests."
        />

        <section className="dashboard-content">
          <div className="page-heading">
            <div>
              <h1>Overview</h1>
              <p>Live summary based on your MealBridge records.</p>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate("/add-donation")}
            >
              + Add Donation
            </button>
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="stats-grid stats-grid-3">
            <StatCard
              title="Total Donations"
              value={stats.totalDonations}
              subtitle="All listings created"
              icon={Package}
            />
            <StatCard
              title="Available Donations"
              value={stats.availableDonations}
              subtitle={`${stats.availableServings} active servings`}
              icon={Utensils}
            />
            <StatCard
              title="Completed Donations"
              value={stats.completedDonations}
              subtitle={`${stats.completedServings} servings collected`}
              icon={CheckCircle2}
            />
            <StatCard
              title="Pending Requests"
              value={stats.pendingRequests}
              subtitle="Awaiting your response"
              icon={ClipboardList}
            />
            <StatCard
              title="Rejected Requests"
              value={stats.rejectedRequests}
              subtitle="Declined or closed"
              icon={XCircle}
            />
            <StatCard
              title="Expiring Soon"
              value={stats.expiringSoonCount}
              subtitle="Within the next 6 hours"
              icon={AlertTriangle}
            />
          </div>

          <div className="dashboard-panels">
            <section className="panel recent-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Donations</h2>
                  <p>Latest food donation activity</p>
                </div>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => navigate("/donor/donations")}
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              {loading ? (
                <p className="loading-text">Loading activity...</p>
              ) : recentDonations.length === 0 ? (
                <div className="empty-state">
                  <Package size={36} />
                  <h3>No donations yet</h3>
                  <p>Your recent donations will appear here.</p>
                </div>
              ) : (
                <div className="recent-donations-list">
                  {recentDonations.map((donation) => (
                    <button
                      type="button"
                      className="recent-donation-item clickable-row"
                      key={donation._id}
                      onClick={() => navigate(`/donations/${donation._id}`)}
                    >
                      <div className="recent-donation-icon">
                        <Utensils size={19} />
                      </div>

                      <div className="recent-donation-info">
                        <h3>{donation.foodName}</h3>
                        <p>
                          {donation.quantity} servings · {donation.location}
                        </p>
                      </div>

                      <span
                        className={`status ${donation.status.toLowerCase()}`}
                      >
                        {donation.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="panel alerts-panel">
              <div className="panel-heading">
                <div>
                  <h2>Expiry Alerts</h2>
                  <p>Pickup deadlines within 6 hours</p>
                </div>
                <Clock size={20} />
              </div>

              {loading ? (
                <p className="loading-text">Checking deadlines...</p>
              ) : expiryAlerts.length === 0 ? (
                <div className="empty-state">
                  <Clock size={32} />
                  <h3>All clear!</h3>
                  <p>No urgent expiry alerts right now.</p>
                </div>
              ) : (
                <div className="recent-donations-list">
                  {expiryAlerts.map((item) => (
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

export default Dashboard;
