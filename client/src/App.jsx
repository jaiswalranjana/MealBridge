import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import NGODashboard from "./pages/NGODashboard";
import AddDonation from "./pages/AddDonation";
import Donations from "./pages/Donations";
import NGORegister from "./pages/NGORegister";
import NGOLogin from "./pages/NGOLogin";
import DonorRegister from "./pages/DonorRegister";
import DonorLogin from "./pages/DonorLogin";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import { isAuthenticated } from "./utils/auth";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

function SectionPlaceholder({ role, title, description }) {
  return (
    <div className="app-layout">
      <Sidebar role={role} />
      <main className="main-content">
        <Navbar role={role} title={title} subtitle={description} />
        <section className="dashboard-content">
          <div className="panel">
            <div className="empty-state">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function SharedProtectedRoute({ children }) {
  if (isAuthenticated("donor")) {
    return children("donor");
  }
  if (isAuthenticated("ngo")) {
    return children("ngo");
  }
  return <Navigate to="/donor-login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Donor Authentication */}
        <Route path="/donor-register" element={<DonorRegister />} />
        <Route path="/donor-login" element={<DonorLogin />} />

        {/* Protected Donor Pages */}
        <Route
          path="/donor/dashboard"
          element={
            <ProtectedRoute role="donor">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/donations"
          element={
            <ProtectedRoute role="donor">
              <Donations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donations"
          element={<Navigate to="/donor/donations" replace />}
        />

        <Route
          path="/add-donation"
          element={
            <ProtectedRoute role="donor">
              <AddDonation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/requests"
          element={
            <ProtectedRoute role="donor">
              <SectionPlaceholder
                role="donor"
                title="NGO Requests"
                description="Incoming NGO food requests will be managed here."
              />
            </ProtectedRoute>
          }
        />

        {/* NGO Authentication */}
        <Route path="/ngo-register" element={<NGORegister />} />
        <Route path="/ngo-login" element={<NGOLogin />} />

        {/* Protected NGO Pages */}
        <Route
          path="/ngo/dashboard"
          element={
            <ProtectedRoute role="ngo">
              <NGODashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ngo/donations"
          element={
            <ProtectedRoute role="ngo">
              <SectionPlaceholder
                role="ngo"
                title="Available Food Donations"
                description="Browse and request available surplus food listings."
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ngo/requests"
          element={
            <ProtectedRoute role="ngo">
              <SectionPlaceholder
                role="ngo"
                title="My Requests"
                description="Track your pending, accepted, and completed requests."
              />
            </ProtectedRoute>
          }
        />

        {/* Shared Analytics Route */}
        <Route
          path="/analytics"
          element={
            <SharedProtectedRoute>
              {(activeRole) => (
                <SectionPlaceholder
                  role={activeRole}
                  title="Impact Analytics"
                  description="Live donation and redistribution metrics are coming in Phase 6."
                />
              )}
            </SharedProtectedRoute>
          }
        />

        {/* 404 Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
