
import { useState } from "react";
import api from "../api/api";
import { setAuth } from "../utils/auth";
import { useNavigate, Link } from "react-router-dom";
import FeedbackBanner from "../components/FeedbackBanner";

function DonorLogin() {
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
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
      const response = await api.post("/donors/login", formData);

      setAuth("donor", response.data.token, response.data.donor);
      navigate("/donor/dashboard");

    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Login failed. Please check your credentials."
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Donor Login</h1>
        <p>Welcome back to MealBridge!</p>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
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
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account?{" "}
          <Link to="/donor-register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default DonorLogin;
