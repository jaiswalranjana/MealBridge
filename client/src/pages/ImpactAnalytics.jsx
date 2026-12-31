import { useEffect, useState } from "react";
import {
  Package,
  Utensils,
  CheckCircle2,
  Users,
  RefreshCw,
  ChartNoAxesCombined
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import FeedbackBanner from "../components/FeedbackBanner";
import {
  MonthlyBarChart,
  CategoryDistributionChart
} from "../components/AnalyticsCharts";
import api from "../api/api";

const INITIAL_SUMMARY = {
  totalDonations: 0,
  totalServingsDonated: 0,
  completedDonations: 0,
  totalServingsRedistributed: 0,
  registeredDonors: 0,
  registeredNGOs: 0,
  participatingNGOs: 0
};

function ImpactAnalytics({ role }) {
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [ngoParticipation, setNgoParticipation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await api.get("/analytics/impact", {
        authRole: role
      });
      setSummary(response.data.summary);
      setMonthlyTrends(response.data.monthlyTrends);
      setCategories(response.data.categoryDistribution);
      setNgoParticipation(response.data.ngoParticipation);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to load impact analytics right now."
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const fetchInitial = async () => {
      try {
        const response = await api.get("/analytics/impact", {
          authRole: role
        });
        if (!ignore) {
          setSummary(response.data.summary);
          setMonthlyTrends(response.data.monthlyTrends);
          setCategories(response.data.categoryDistribution);
          setNgoParticipation(response.data.ngoParticipation);
        }
      } catch (error) {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load impact analytics right now."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchInitial();
    return () => {
      ignore = true;
    };
  }, [role]);

  return (
    <div className="app-layout">
      <Sidebar role={role} />

      <main className="main-content">
        <Navbar
          role={role}
          title="Impact Analytics"
          subtitle="Real-time redistribution insights from MealBridge database records."
        />

        <section className="dashboard-content">
          <div className="page-heading">
            <div>
              <h1>Platform Impact</h1>
              <p>
                All figures reflect recorded listings, servings, and completed
                collections.
              </p>
            </div>
            <button
              type="button"
              className="refresh-btn"
              onClick={loadAnalytics}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="stats-grid">
            <StatCard
              title="Servings Donated"
              value={summary.totalServingsDonated}
              subtitle={`${summary.totalDonations} total donation listings`}
              icon={Package}
            />
            <StatCard
              title="Servings Redistributed"
              value={summary.totalServingsRedistributed}
              subtitle="From completed collections"
              icon={Utensils}
            />
            <StatCard
              title="Completed Donations"
              value={summary.completedDonations}
              subtitle="Confirmed handoffs"
              icon={CheckCircle2}
            />
            <StatCard
              title="NGO Participation"
              value={`${summary.participatingNGOs} / ${summary.registeredNGOs}`}
              subtitle="Active NGOs vs registered"
              icon={Users}
            />
          </div>

          {loading ? (
            <p className="loading-text">Calculating analytics from database...</p>
          ) : (
            <>
              <div className="dashboard-panels">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Monthly Donation Trends</h2>
                      <p>Last 6 months (servings donated vs redistributed)</p>
                    </div>
                    <ChartNoAxesCombined size={20} />
                  </div>
                  <MonthlyBarChart data={monthlyTrends} />
                </section>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Food Category Distribution</h2>
                      <p>Share of donated servings by category</p>
                    </div>
                  </div>
                  <CategoryDistributionChart data={categories} />
                </section>
              </div>

              <section className="panel" style={{ marginTop: "20px" }}>
                <div className="panel-heading">
                  <div>
                    <h2>NGO Participation Breakdown</h2>
                    <p>
                      Top participating NGOs based on recorded requests and
                      completed collections
                    </p>
                  </div>
                </div>

                {ngoParticipation.length === 0 ? (
                  <div className="empty-state">
                    <Users size={34} />
                    <h3>No NGO activity recorded yet</h3>
                    <p>Participation metrics will appear once NGOs submit requests.</p>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>NGO Name</th>
                          <th>Total Requests</th>
                          <th>Completed Collections</th>
                          <th>Servings Collected</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ngoParticipation.map((ngo) => (
                          <tr key={ngo.ngoName}>
                            <td>
                              <strong>{ngo.ngoName}</strong>
                            </td>
                            <td>{ngo.totalRequests}</td>
                            <td>{ngo.completedCount}</td>
                            <td>{ngo.servingsCollected} servings</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <p className="analytics-note">
                Measurement note: MealBridge collects quantities in{" "}
                <strong>servings</strong>, not weight. Analytics intentionally
                report servings and donation counts without estimating kilograms.
              </p>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default ImpactAnalytics;
