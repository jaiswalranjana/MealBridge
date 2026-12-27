import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function NGOLogin() {
  const navigate = useNavigate();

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

    try {
      const response = await axios.post(
        "http://localhost:5000/api/ngos/login",
        formData
      );

      localStorage.setItem("ngoToken", response.data.token);
      localStorage.setItem(
        "ngoDetails",
        JSON.stringify(response.data.ngo)
      );

      alert("Login successful!");
      navigate("/donations");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>NGO Login</h1>
        <p>Welcome back to MealBridge!</p>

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

        <button type="submit">Login</button>

        <p>
          Don't have an account?{" "}
          <Link to="/ngo-register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default NGOLogin;