import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, PackagePlus } from "lucide-react";

function AddDonation() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    foodName: "",
    foodType: "Cooked Food",
    quantity: "",
    location: "",
    expiryDate: "",
    description: ""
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
        "http://localhost:5000/api/donations",
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("donorToken")}`
          }
        }
      );

      alert("Donation added successfully!");

      console.log("Saved donation:", response.data.donation);

      setFormData({
        foodName: "",
        foodType: "Cooked Food",
        quantity: "",
        location: "",
        expiryDate: "",
        description: ""
      });

    } catch (error) {
      console.error("Donation error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to save donation. Please try again."
      );
    }
  };

  return (
    <div className="form-page">
      <button className="back-btn" onClick={() => navigate("/donor/dashboard")}>
        <ArrowLeft size={17} /> Back to Dashboard
      </button>

      <div className="form-heading">
        <div className="form-heading-icon">
          <PackagePlus size={25} />
        </div>
        <div>
          <h1>Add Food Donation</h1>
          <p>Share surplus food with people who need it.</p>
        </div>
      </div>

      <form className="donation-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Food Name</label>
          <input
            name="foodName"
            value={formData.foodName}
            onChange={handleChange}
            placeholder="e.g. Vegetable Biryani"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Food Type</label>
            <select
              name="foodType"
              value={formData.foodType}
              onChange={handleChange}
            >
              <option>Cooked Food</option>
              <option>Raw Food</option>
              <option>Packaged Food</option>
              <option>Bakery Items</option>
              <option>Fruits & Vegetables</option>
            </select>
          </div>

          <div className="form-group">
            <label>Quantity (servings)</label>
            <input
              type="number"
              name="quantity"
              min="1"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="e.g. 50"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Pickup Location</label>
          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Enter complete pickup address"
            required
          />
        </div>

        <div className="form-group">
          <label>Food Expiry / Pickup Deadline</label>
          <input
            type="datetime-local"
            name="expiryDate"
            min={new Date().toISOString().slice(0, 16)}
            value={formData.expiryDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Additional Details</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Mention packaging, storage conditions, etc."
            rows="4"
          />
        </div>

        <label className="safety-check">
          <input type="checkbox" required />
          I confirm that the food information provided is accurate
          and the food has been stored and handled appropriately.
        </label>

        <button type="submit" className="primary-btn submit-btn">
          Submit Donation
        </button>
      </form>
    </div>
  );
}

export default AddDonation;
