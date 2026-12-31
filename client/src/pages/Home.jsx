import { Link, useNavigate } from "react-router-dom";
import { Utensils, HandHeart, ArrowRight, Leaf } from "lucide-react";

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
          MealBridge connects food donors with NGOs to ensure
          surplus food reaches people who need it.
        </p>

        <h3>How would you like to continue?</h3>

        <div className="role-cards">
          <div className="role-card">
            <Utensils size={35} />
            <h2>I&apos;m a Donor</h2>
            <p>
              College, restaurant or event organizer?
              Share your surplus food with those in need.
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
              Register your NGO and discover available
              food donations in your area.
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

      <footer>
        © 2026 MealBridge. Together, let&apos;s reduce food waste.
      </footer>
    </div>
  );
}

export default Home;
