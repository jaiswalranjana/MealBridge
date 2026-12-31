import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ICON_MAP = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info
};

function FeedbackBanner({ type = "info", message, onClose }) {
  if (!message) return null;

  const Icon = ICON_MAP[type] || Info;
  const ariaRole = type === "error" ? "alert" : "status";

  return (
    <div className={`feedback-banner ${type}`} role={ariaRole}>
      <Icon size={18} className="feedback-icon" />
      <span className="feedback-text">{message}</span>
      {onClose && (
        <button
          type="button"
          className="feedback-close"
          onClick={onClose}
          aria-label="Dismiss message"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default FeedbackBanner;
