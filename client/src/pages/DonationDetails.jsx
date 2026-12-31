import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Clock,
  Phone,
  Mail,
  ShieldAlert,
  Utensils,
  Send,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import RequestModal from "../components/RequestModal";
import api from "../api/api";
import { getExpiryLabel } from "../utils/dateUtils";

function DonationDetails({ role }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadDetails = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/donations/${id}`, {
          authRole: role
        });
        if (!ignore) {
          setDonation(response.data);
        }
      } catch (error) {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load donation details."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDetails();
    return () => {
      ignore = true;
    };
  }, [id, role]);

  const handleRequestSubmit = async ({ donationId, message, pickupTime }) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await api.post(
        "/requests",
        { donationId, message, pickupTime },
        { authRole: "ngo" }
      );
      setDonation((prev) => ({
        ...prev,
        status: "Requested",
        myRequest: response.data.request
      }));
      setShowRequestModal(false);
      setFeedback({
        type: "success",
        message: "Donation request submitted successfully!"
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to submit your request."
      });
    } finally {
      setSubmitting(false);
    }
  };

  const backPath = role === "ngo" ? "/ngo/donations" : "/donor/donations";

  return (
    <div className="app-layout">
      <Sidebar role={role} />

      <main className="main-content">
        <Navbar
          role={role}
          title="Donation Details"
          subtitle="Full food listing, pickup deadline, and handling information."
        />

        <section className="donations-page details-container">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate(backPath)}
          >
            <ArrowLeft size={17} /> Back to Donations
          </button>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          {loading ? (
            <p className="loading-text">Loading donation details...</p>
          ) : !donation ? (
            <div className="no-donations">
              <Utensils size={40} />
              <h3>Donation not available</h3>
              <p>This listing may have been removed or restricted.</p>
            </div>
          ) : (
            <div className="details-grid">
              <div className="panel details-main-card">
                <div className="donation-card-top">
                  <span className="food-type">{donation.foodType}</span>
                  <div className="badge-group">
                    {donation.expiringSoon && (
                      <span className="status expiring-soon">
                        <AlertTriangle size={12} /> Expiring Soon
                      </span>
                    )}
                    <span className={`status ${donation.status.toLowerCase()}`}>
                      {donation.status}
                    </span>
                  </div>
                </div>

                <h1 className="details-title">{donation.foodName}</h1>
                <p className="details-quantity">
                  {donation.quantity} servings available
                </p>

                <div className="details-meta-list">
                  <div className="donation-detail">
                    <MapPin size={17} />
                    <span>
                      <strong>Pickup Location:</strong> {donation.location}
                    </span>
                  </div>

                  <div className="donation-detail">
                    <Clock size={17} />
                    <span>
                      <strong>Pickup / Expiry Deadline:</strong>{" "}
                      {new Date(donation.expiryDate).toLocaleString()} (
                      {getExpiryLabel(donation.expiryDate)})
                    </span>
                  </div>

                  <div className="donation-detail">
                    <Building2 size={17} />
                    <span>
                      <strong>Donor Organization:</strong>{" "}
                      {donation.donor?.organizationName || "Legacy Donor"} (
                      {donation.donor?.organizationType || "Organization"})
                    </span>
                  </div>

                  {donation.donor?.phone && (
                    <div className="donation-detail">
                      <Phone size={17} />
                      <span>
                        <strong>Phone:</strong> {donation.donor.phone}
                      </span>
                    </div>
                  )}

                  {donation.donor?.email && (
                    <div className="donation-detail">
                      <Mail size={17} />
                      <span>
                        <strong>Email:</strong> {donation.donor.email}
                      </span>
                    </div>
                  )}
                </div>

                <div className="details-description-box">
                  <h3>Additional Handling &amp; Packaging Details</h3>
                  <p>
                    {donation.description ||
                      "No additional storage or packaging notes provided by the donor."}
                  </p>
                </div>

                {role === "ngo" && (
                  <div className="details-action-area">
                    {donation.myRequest ? (
                      <div className="requested-indicator">
                        <CheckCircle2 size={16} />
                        <span>
                          Your request status: {donation.myRequest.status}
                        </span>
                      </div>
                    ) : ["Available", "Requested"].includes(donation.status) ? (
                      <button
                        type="button"
                        className="primary-btn request-btn"
                        onClick={() => setShowRequestModal(true)}
                      >
                        <Send size={15} /> Request This Donation
                      </button>
                    ) : (
                      <p className="field-hint">
                        This donation is no longer open for requests.
                      </p>
                    )}
                  </div>
                )}

                {role === "donor" && donation.pendingRequestCount > 0 && (
                  <div className="details-action-area">
                    <button
                      type="button"
                      className="primary-btn request-btn"
                      onClick={() => navigate("/donor/requests")}
                    >
                      Review {donation.pendingRequestCount} Pending Request(s)
                    </button>
                  </div>
                )}
              </div>

              <aside className="panel safety-panel">
                <div className="safety-panel-header">
                  <ShieldAlert size={22} />
                  <h2>Food Handling &amp; Safety Note</h2>
                </div>
                <p>
                  <strong>Important Disclaimer:</strong> MealBridge connects
                  donors and NGOs to reduce food waste. MealBridge{" "}
                  <strong>does not inspect or certify food as safe</strong> for
                  consumption.
                </p>
                <ul>
                  <li>
                    Verify packaging seal, odor, temperature, and visual
                    freshness before pickup and distribution.
                  </li>
                  <li>
                    Confirm preparation time, ingredients, and allergen details
                    directly with the donor organization.
                  </li>
                  <li>
                    Transport perishable and cooked items safely and distribute
                    before the stated pickup deadline.
                  </li>
                  <li>
                    When in doubt about food quality, do not distribute it.
                  </li>
                </ul>
              </aside>
            </div>
          )}
        </section>
      </main>

      <RequestModal
        donation={showRequestModal ? donation : null}
        submitting={submitting}
        onClose={() => setShowRequestModal(false)}
        onSubmit={handleRequestSubmit}
      />
    </div>
  );
}

export default DonationDetails;
