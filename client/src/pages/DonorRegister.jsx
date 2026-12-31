
import { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import FeedbackBanner from "../components/FeedbackBanner";

function DonorRegister() {
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    organizationName: "",
    organizationType: "",
    email: "",
    password: "",
    phone: "",
    location: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      await api.post("/donors/register", formData);

      setFeedback({
        type: "success",
        message: "Donor registered successfully! Redirecting to login..."
      });
      setTimeout(() => navigate("/donor-login"), 900);

    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Registration failed. Please try again."
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Register as Donor</h1>
        <p>Join MealBridge and help reduce food waste.</p>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        <input
          name="organizationName"
          placeholder="College / Restaurant / Organization Name"
          value={formData.organizationName}
          onChange={handleChange}
          required
        />

        <select
          name="organizationType"
          value={formData.organizationType}
          onChange={handleChange}
          required
        >
          <option value="">Select Organization Type</option>
          <option value="College">College</option>
          <option value="Restaurant">Restaurant</option>
          <option value="Event Organizer">Event Organizer</option>
        </select>

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password (minimum 6 characters)"
          value={formData.password}
          onChange={handleChange}
          minLength={6}
          required
        />

        <input
          name="phone"
          placeholder="Contact Number"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <input
          name="location"
          placeholder="Organization Location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Registering..." : "Register as Donor"}
        </button>

        <p>
          Already registered? <Link to="/donor-login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default DonorRegister;
