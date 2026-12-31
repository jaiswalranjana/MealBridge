import api from "../api/api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, PackagePlus } from "lucide-react";
import FeedbackBanner from "../components/FeedbackBanner";
import { toLocalDateTimeInput } from "../utils/dateUtils";

function AddDonation() {
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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
    setFeedback(null);

    const parsedExpiry = new Date(formData.expiryDate);
    if (Number.isNaN(parsedExpiry.getTime()) || parsedExpiry.getTime() <= Date.now()) {
      setFeedback({
        type: "error",
        message: "Please choose a future pickup/expiry deadline in your local time."
      });
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        expiryDate: parsedExpiry.toISOString()
      };

      await api.post("/donations", payload, {
        authRole: "donor"
      });

      setFeedback({
        type: "success",
        message: "Donation added successfully! It is now visible to NGOs."
      });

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

      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to save donation. Please try again."
      });
    } finally {
      setSubmitting(false);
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
        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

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
            min={toLocalDateTimeInput()}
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

        <button type="submit" className="primary-btn submit-btn" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Donation"}
        </button>
      </form>
    </div>
  );
}

export default AddDonation;
