import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home, Leaf } from "lucide-react";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-icon">
          <Leaf size={32} />
        </div>
        <span className="not-found-code">404</span>
        <h1>Page Not Found</h1>
        <p>
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="not-found-actions">
          <button
            type="button"
            className="refresh-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} /> Go Back
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => navigate("/")}
          >
            <Home size={16} /> Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
