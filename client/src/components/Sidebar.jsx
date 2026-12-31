import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Utensils,
  PlusCircle,
  ClipboardList,
  ChartNoAxesCombined,
  UserCircle,
  Leaf,
  LogOut
} from "lucide-react";
import { clearAuth, getLoginPath } from "../utils/auth";

const donorMenuItems = [
  { name: "Overview", icon: LayoutDashboard, path: "/donor/dashboard" },
  { name: "My Donations", icon: Utensils, path: "/donor/donations" },
  { name: "Add Donation", icon: PlusCircle, path: "/add-donation" },
  { name: "NGO Requests", icon: ClipboardList, path: "/donor/requests" },
  { name: "Impact Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
  { name: "Profile", icon: UserCircle, path: "/profile" }
];

const ngoMenuItems = [
  { name: "Overview", icon: LayoutDashboard, path: "/ngo/dashboard" },
  { name: "Available Food", icon: Utensils, path: "/ngo/donations" },
  { name: "My Requests", icon: ClipboardList, path: "/ngo/requests" },
  { name: "Impact Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
  { name: "Profile", icon: UserCircle, path: "/profile" }
];

function Sidebar({ role = "donor" }) {
  const navigate = useNavigate();
  const menuItems = role === "ngo" ? ngoMenuItems : donorMenuItems;

  const handleLogout = () => {
    clearAuth(role);
    navigate(getLoginPath(role), { replace: true });
  };

  return (
    <aside className="sidebar">
      <div
        className="brand"
        onClick={() =>
          navigate(role === "ngo" ? "/ngo/dashboard" : "/donor/dashboard")
        }
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            navigate(role === "ngo" ? "/ngo/dashboard" : "/donor/dashboard");
          }
        }}
        style={{ cursor: "pointer" }}
      >
        <div className="brand-icon">
          <Leaf size={23} />
        </div>
        <div>
          <h2>MealBridge</h2>
          <span>{role === "ngo" ? "NGO Portal" : "Donor Portal"}</span>
        </div>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `menu-item ${isActive ? "active" : ""}`
              }
              key={item.name}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="menu-item" type="button" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
        <p>© 2026 MealBridge</p>
      </div>
    </aside>
  );
}

export default Sidebar;
