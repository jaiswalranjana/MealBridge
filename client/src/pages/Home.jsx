import { Link, useNavigate } from "react-router-dom";
import {
  Utensils,
  HandHeart,
  ArrowRight,
  Leaf,
  PackagePlus,
  ClipboardCheck,
  Truck
} from "lucide-react";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <nav className="home-navbar">
        <h2>
          <Leaf /> MealBridge
        </h2>
        <div className="home-nav-actions">
          <button
            type="button"
            className="outline-btn"
            onClick={() => navigate("/donor-login")}
          >
            Donor Login
          </button>
          <button
            type="button"
            className="solid-btn"
            onClick={() => navigate("/ngo-login")}
          >
            NGO Login
          </button>
        </div>
      </nav>

      <section className="hero-section">
        <p className="hero-tag">FOOD CONNECTS US</p>

        <h1>
          Turning Surplus Food Into
          <span> Hope &amp; Happiness.</span>
        </h1>

        <p>
          MealBridge connects colleges, restaurants, and event organizers with
          verified-workflow NGO requests so usable surplus food reaches people
          who need it before it expires.
        </p>

        <h3>How would you like to continue?</h3>

        <div className="role-cards">
          <div className="role-card">
            <Utensils size={35} />
            <h2>I&apos;m a Donor</h2>
            <p>
              College, restaurant or event organizer? Share your surplus food
              and review incoming NGO pickup requests.
            </p>
            <button type="button" onClick={() => navigate("/donor-register")}>
              Continue as Donor <ArrowRight size={17} />
            </button>
            <p className="role-card-login">
              Already registered? <Link to="/donor-login">Donor Login</Link>
            </p>
          </div>

          <div className="role-card">
            <HandHeart size={35} />
            <h2>I&apos;m an NGO</h2>
            <p>
              Register your NGO, browse non-expired food listings, and send
              coordinated pickup requests in your area.
            </p>
            <button type="button" onClick={() => navigate("/ngo-register")}>
              Continue as NGO <ArrowRight size={17} />
            </button>
            <p className="role-card-login">
              Already registered? <Link to="/ngo-login">NGO Login</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="workflow-section">
        <h2>How MealBridge Works</h2>
        <p className="workflow-subtitle">
          A transparent three-step handoff from surplus listing to collection.
        </p>

        <div className="workflow-grid">
          <div className="workflow-step">
            <div className="workflow-icon">
              <PackagePlus size={22} />
            </div>
            <h3>1. Donors List Surplus Food</h3>
            <p>
              Add food category, serving count, pickup address, handling notes,
              and local expiry deadline.
            </p>
          </div>

          <div className="workflow-step">
            <div className="workflow-icon">
              <ClipboardCheck size={22} />
            </div>
            <h3>2. NGOs Request &amp; Donors Approve</h3>
            <p>
              NGOs submit pickup requests with notes and preferred timing.
              Donors accept one claim to prevent conflicts.
            </p>
          </div>

          <div className="workflow-step">
            <div className="workflow-icon">
              <Truck size={22} />
            </div>
            <h3>3. Pickup &amp; Real Impact Tracking</h3>
            <p>
              Once collected, donors mark the donation completed. Dashboards
              and analytics update directly from MongoDB records.
            </p>
          </div>
        </div>

        <p className="home-disclaimer">
          Note: MealBridge facilitates food redistribution connections and does
          not inspect or certify food safety. Donors and NGOs remain responsible
          for safe handling and inspection prior to distribution.
        </p>
      </section>

      <footer>
        <p>© 2026 MealBridge · Reducing food waste through community action.</p>
      </footer>
    </div>
  );
}

export default Home;
