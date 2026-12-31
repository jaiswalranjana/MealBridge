import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import NGODashboard from "./pages/NGODashboard";
import NGOAvailableDonations from "./pages/NGOAvailableDonations";
import NGORequests from "./pages/NGORequests";
import AddDonation from "./pages/AddDonation";
import Donations from "./pages/Donations";
import DonationDetails from "./pages/DonationDetails";
import DonorRequests from "./pages/DonorRequests";
import ImpactAnalytics from "./pages/ImpactAnalytics";
import Profile from "./pages/Profile";
import NGORegister from "./pages/NGORegister";
import NGOLogin from "./pages/NGOLogin";
import DonorRegister from "./pages/DonorRegister";
import DonorLogin from "./pages/DonorLogin";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import { isAuthenticated } from "./utils/auth";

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
              <DonorRequests />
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
              <NGOAvailableDonations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ngo/requests"
          element={
            <ProtectedRoute role="ngo">
              <NGORequests />
            </ProtectedRoute>
          }
        />

        {/* Shared Donation Details Route */}
        <Route
          path="/donations/:id"
          element={
            <SharedProtectedRoute>
              {(activeRole) => <DonationDetails role={activeRole} />}
            </SharedProtectedRoute>
          }
        />

        {/* Shared Analytics Route */}
        <Route
          path="/analytics"
          element={
            <SharedProtectedRoute>
              {(activeRole) => <ImpactAnalytics role={activeRole} />}
            </SharedProtectedRoute>
          }
        />

        {/* Shared Profile Route */}
        <Route
          path="/profile"
          element={
            <SharedProtectedRoute>
              {(activeRole) => <Profile role={activeRole} />}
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
