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
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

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

          <div className="stats-grid">
            <StatCard
              title="Total Donations"
              value="--"
              subtitle="All food donations"
              icon={Package}
            />

            <StatCard
              title="Active NGOs"
              value="--"
              subtitle="Registered NGO partners"
              icon={Users}
            />

            <StatCard
              title="Food Available"
              value="--"
              subtitle="Currently listed donations"
              icon={Utensils}
            />

            <StatCard
              title="Food Saved"
              value="--"
              subtitle="Completed donations"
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
                <button className="text-btn">
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="empty-state">
                <Package size={36} />
                <h3>No donations yet</h3>
                <p>Your recent donations will appear here.</p>
              </div>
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
