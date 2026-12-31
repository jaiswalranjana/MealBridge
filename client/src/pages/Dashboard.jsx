import {
  Package,
  Users,
  Utensils,
  Leaf,
  Clock,
  ArrowUpRight
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import FeedbackBanner from "../components/FeedbackBanner";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/api";

function Dashboard() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [feedback, setFeedback] = useState(null);

useEffect(() => {
  const fetchDonations = async () => {
    try {
      const response = await api.get("/donations/mine", {
        authRole: "donor"
      });

      setDonations(response.data);
    } catch (error) {
      console.error("Dashboard data error:", error);
      setFeedback({
        type: "error",
        message: "Unable to load your dashboard donations right now."
      });
    }
  };

  fetchDonations();
}, []);

const totalDonations = donations.length;

const availableFood = donations
  .filter((item) => item.status === "Available")
  .reduce((total, item) => total + Number(item.quantity), 0);

const completedFood = donations
  .filter((item) => item.status === "Completed")
  .reduce((total, item) => total + Number(item.quantity), 0);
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
              <p>Track food donations and make an impact.</p>
            </div>

           <button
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

          <div className="stats-grid">
           <StatCard
                 title="Total Donations"
                 value={totalDonations}
                  subtitle="Total food donations"
                icon={Package}
               />

                <StatCard
                title="Active NGOs"
                value="--"
               subtitle="Registered NGOs"
                  icon={Users}
                 />

                <StatCard
                 title="Food Available"
                value={availableFood}
               subtitle="Servings available"
                icon={Utensils}
                 />

              <StatCard
              title="Food Saved"
             value={completedFood}
                subtitle="Servings rescued"
                 icon={Leaf}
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

              
           {donations.length === 0 ? (
              <div className="empty-state">
             <Package size={36} />
            <h3>No donations yet</h3>
              <p>Your recent donations will appear here.</p>
              </div>
            ) : (
          <div className="recent-donations-list">
            {donations.slice(0, 4).map((donation) => (
            <div className="recent-donation-item" key={donation._id}>
        <div className="recent-donation-icon">
          <Utensils size={19} />
        </div>

        <div className="recent-donation-info">
          <h3>{donation.foodName}</h3>
          <p>{donation.quantity} servings · {donation.location}</p>
        </div>

        <span className={`status ${donation.status.toLowerCase()}`}>
          {donation.status}
        </span>
      </div>
    ))}
  </div>
)}

            </section>

            <section className="panel alerts-panel">
              <div className="panel-heading">
                <div>
                  <h2>Expiry Alerts</h2>
                  <p>Food pickup deadlines</p>
                </div>
                <Clock size={20} />
              </div>

              <div className="empty-state">
                <Clock size={32} />
                <h3>All clear!</h3>
                <p>No urgent expiry alerts right now.</p>
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
