import { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import FeedbackBanner from "../components/FeedbackBanner";

function NGORegister() {
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    ngoName: "",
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
      await api.post("/ngos/register", formData);

      setFeedback({
        type: "success",
        message: "NGO registered successfully! Redirecting to login..."
      });
      setTimeout(() => navigate("/ngo-login"), 900);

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
        <h1>Register Your NGO</h1>
        <p>Join MealBridge and help reduce food waste.</p>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        <input
          name="ngoName"
          placeholder="NGO Name"
          value={formData.ngoName}
          onChange={handleChange}
          required
        />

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
          placeholder="Password"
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
          placeholder="NGO Location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Registering..." : "Register NGO"}
        </button>

        <p>
          Already registered? <Link to="/ngo-login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default NGORegister;