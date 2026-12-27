
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function DonorRegister() {
  const navigate = useNavigate();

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

    try {
      await axios.post(
        "http://localhost:5000/api/donors/register",
        formData
      );

      alert("Donor registered successfully!");
      navigate("/donor-login");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Register as Donor</h1>
        <p>Join MealBridge and help reduce food waste.</p>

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

        <button type="submit">Register as Donor</button>

        <p>
          Already registered? <Link to="/donor-login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default DonorRegister;
