import { useEffect, useState } from "react";
import { UserCircle, Save } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FeedbackBanner from "../components/FeedbackBanner";
import api from "../api/api";
import { updateStoredUser } from "../utils/auth";

function Profile({ role }) {
  const isDonor = role === "donor";
  const endpoint = isDonor ? "/donors/me" : "/ngos/me";

  const [formData, setFormData] = useState({
    organizationName: "",
    organizationType: "College",
    ngoName: "",
    email: "",
    phone: "",
    location: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadProfile = async () => {
      try {
        const response = await api.get(endpoint, { authRole: role });
        if (!ignore) {
          setFormData({
            organizationName: response.data.organizationName || "",
            organizationType: response.data.organizationType || "College",
            ngoName: response.data.ngoName || "",
            email: response.data.email || "",
            phone: response.data.phone || "",
            location: response.data.location || ""
          });
        }
      } catch (error) {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message || "Unable to load your profile."
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProfile();
    return () => {
      ignore = true;
    };
  }, [endpoint, role]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const nameValue = isDonor ? formData.organizationName : formData.ngoName;
    if (!nameValue.trim() || !formData.phone.trim() || !formData.location.trim()) {
      setFeedback({
        type: "error",
        message: "Please fill in all required organization fields."
      });
      return;
    }

    setSaving(true);
    try {
      const payload = isDonor
        ? {
            organizationName: formData.organizationName.trim(),
            organizationType: formData.organizationType,
            phone: formData.phone.trim(),
            location: formData.location.trim()
          }
        : {
            ngoName: formData.ngoName.trim(),
            phone: formData.phone.trim(),
            location: formData.location.trim()
          };

      const response = await api.patch(endpoint, payload, { authRole: role });
      const updatedUser = isDonor ? response.data.donor : response.data.ngo;
      if (updatedUser) {
        updateStoredUser(role, updatedUser);
      }

      setFeedback({
        type: "success",
        message: "Profile updated successfully!"
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Unable to update your profile."
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar role={role} />

      <main className="main-content">
        <Navbar
          role={role}
          title="Organization Profile"
          subtitle="View and update your account and contact details."
        />

        <section className="form-page">
          <div className="form-heading">
            <div className="form-heading-icon">
              <UserCircle size={26} />
            </div>
            <div>
              <h1>{isDonor ? "Donor Profile" : "NGO Profile"}</h1>
              <p>Keep your contact details accurate for smooth pickups.</p>
            </div>
          </div>

          {loading ? (
            <p className="loading-text">Loading profile...</p>
          ) : (
            <form className="donation-form" onSubmit={handleSubmit}>
              <FeedbackBanner
                type={feedback?.type}
                message={feedback?.message}
                onClose={() => setFeedback(null)}
              />

              {isDonor ? (
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="organizationName">Organization Name</label>
                    <input
                      id="organizationName"
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="organizationType">Organization Type</label>
                    <select
                      id="organizationType"
                      name="organizationType"
                      value={formData.organizationType}
                      onChange={handleChange}
                      required
                    >
                      <option value="College">College</option>
                      <option value="Restaurant">Restaurant</option>
                      <option value="Event Organizer">Event Organizer</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <label htmlFor="ngoName">NGO Name</label>
                  <input
                    id="ngoName"
                    name="ngoName"
                    value={formData.ngoName}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="email">Email Address (read-only)</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="readonly-input"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone">Contact Phone</label>
                  <input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="location">Location / Address</label>
                  <input
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="primary-btn submit-btn modal-submit-btn"
                style={{ justifyContent: "center" }}
                disabled={saving}
              >
                <Save size={16} />
                {saving ? "Saving Changes..." : "Save Profile Changes"}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

export default Profile;
