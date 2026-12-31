import { UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getUser } from "../utils/auth";

function Navbar({
  role = "donor",
  title = "Dashboard Overview",
  subtitle = "Welcome back! Here's what's happening today."
}) {
  const navigate = useNavigate();
  const user = getUser(role);
  const displayName =
    role === "ngo"
      ? user?.ngoName || "NGO Account"
      : user?.organizationName || "Donor Account";
  const displayRole =
    role === "ngo"
      ? "NGO Partner"
      : user?.organizationType
        ? `Donor · ${user.organizationType}`
        : "Food Donor";

  return (
    <header className="navbar">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          className="profile profile-link-btn"
          onClick={() => navigate("/profile")}
        >
          <UserCircle size={34} />
          <div>
            <strong>{displayName}</strong>
            <span>{displayRole}</span>
          </div>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
