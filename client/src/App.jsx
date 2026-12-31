import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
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
          path="/add-donation"
          element={
            <ProtectedRoute role="donor">
              <AddDonation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donations"
          element={
            <ProtectedRoute role="donor">
              <Donations />
            </ProtectedRoute>
          }
        />

        {/* NGO Authentication */}
        <Route path="/ngo-register" element={<NGORegister />} />
        <Route path="/ngo-login" element={<NGOLogin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
