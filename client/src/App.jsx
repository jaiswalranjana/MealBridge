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
import ProtectedRoute from "./components/ProtectedRoute";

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
      </Routes>
    </BrowserRouter>
  );
}

export default App;
