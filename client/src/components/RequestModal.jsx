import { useState } from "react";
import { X, Send } from "lucide-react";

const toLocalDateTimeInput = (dateValue) => {
  const date = new Date(dateValue);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

function RequestModal({ donation, submitting, onClose, onSubmit }) {
  const [message, setMessage] = useState("");
  const [pickupTime, setPickupTime] = useState("");

  if (!donation) return null;

  const minDateTime = toLocalDateTimeInput(new Date());
  const maxDateTime = toLocalDateTimeInput(donation.expiryDate);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      donationId: donation._id,
      message: message.trim(),
      pickupTime: pickupTime || null
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="request-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="request-modal-title">Request Food Donation</h2>
            <p>{donation.foodName} · {donation.quantity} servings</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="pickupTime">Preferred Pickup Time (optional)</label>
            <input
              id="pickupTime"
              type="datetime-local"
              min={minDateTime}
              max={maxDateTime}
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
            />
            <span className="field-hint">
              Deadline: {new Date(donation.expiryDate).toLocaleString()}
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="requestMessage">Message for Donor (optional)</label>
            <textarea
              id="requestMessage"
              rows="3"
              maxLength={500}
              placeholder="Share pickup team details, containers needed, or estimated arrival."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="refresh-btn"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary-btn modal-submit-btn"
              disabled={submitting}
            >
              <Send size={15} />
              {submitting ? "Sending..." : "Send Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RequestModal;
