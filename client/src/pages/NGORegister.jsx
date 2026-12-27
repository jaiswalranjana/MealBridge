import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function NGORegister() {
  const navigate = useNavigate();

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

    try {
      await axios.post(
        "http://localhost:5000/api/ngos/register",
        formData
      );

      alert("NGO registered successfully!");
      navigate("/ngo-login");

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
        <h1>Register Your NGO</h1>
        <p>Join MealBridge and help reduce food waste.</p>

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

        <button type="submit">Register NGO</button>

        <p>
          Already registered? <Link to="/ngo-login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default NGORegister;