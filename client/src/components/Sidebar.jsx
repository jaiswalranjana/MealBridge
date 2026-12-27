import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Utensils,
  PlusCircle,
  ClipboardList,
  ChartNoAxesCombined,
  Leaf,
  LogOut
} from "lucide-react";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard, path: "/" },
  { name: "Food Donations", icon: Utensils, path: "/donations" },
  { name: "Add Donation", icon: PlusCircle, path: "/add-donation" },
  { name: "NGO Requests", icon: ClipboardList, path: "/requests" },
  { name: "Impact Analytics", icon: ChartNoAxesCombined, path: "/analytics" }
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Leaf size={23} />
        </div>
        <div>
          <h2>MealBridge</h2>
          <span>Food for everyone</span>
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
        <button className="menu-item">
          <LogOut size={19} />
          <span>Logout</span>
        </button>
        <p>© 2026 MealBridge</p>
      </div>
    </aside>
  );
}

export default Sidebar;
