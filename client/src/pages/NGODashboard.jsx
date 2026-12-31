import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, ClipboardList, CheckCircle2, Clock, Utensils } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import api from "../api/api";

function NGODashboard() {
  const navigate = useNavigate();
  const [availableDonations, setAvailableDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadAvailable = async () => {
      try {
        const response = await api.get("/donations/available", {
          authRole: "ngo"
        });
        if (!ignore) {
          setAvailableDonations(response.data);
        }
      } catch (error) {
        console.error("NGO dashboard error:", error);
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

  const totalServingsAvailable = availableDonations.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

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
              <p>Discover available surplus food and coordinate pickups.</p>
            </div>

            <button
              className="primary-btn"
              onClick={() => navigate("/ngo/donations")}
            >
              Browse Available Food
            </button>
          </div>

          <div className="stats-grid">
            <StatCard
              title="Available Donations"
              value={availableDonations.length}
              subtitle="Listings ready to request"
              icon={Package}
            />
            <StatCard
              title="Servings Available"
              value={totalServingsAvailable}
              subtitle="Ready for pickup"
              icon={Utensils}
            />
            <StatCard
              title="Active Requests"
              value="0"
              subtitle="Pending donor approval"
              icon={ClipboardList}
            />
            <StatCard
              title="Completed Collections"
              value="0"
              subtitle="Successfully collected"
              icon={CheckCircle2}
            />
          </div>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Available Donations</h2>
                <p>Sorted by nearest pickup deadline</p>
              </div>
              <Clock size={20} />
            </div>

            {loading ? (
              <p className="loading-text">Loading available donations...</p>
            ) : availableDonations.length === 0 ? (
              <div className="empty-state">
                <Package size={36} />
                <h3>No available donations right now</h3>
                <p>Check back soon for new surplus food listings.</p>
              </div>
            ) : (
              <div className="recent-donations-list">
                {availableDonations.slice(0, 5).map((donation) => (
                  <div className="recent-donation-item" key={donation._id}>
                    <div className="recent-donation-icon">
                      <Utensils size={19} />
                    </div>
                    <div className="recent-donation-info">
                      <h3>{donation.foodName}</h3>
                      <p>
                        {donation.quantity} servings · {donation.location} ·{" "}
                        {donation.donor?.organizationName || "Legacy Donor"}
                      </p>
                    </div>
                    <span className={`status ${donation.status.toLowerCase()}`}>
                      {donation.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  );
}

export default NGODashboard;
