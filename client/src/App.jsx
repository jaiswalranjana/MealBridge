import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AddDonation from "./pages/AddDonation";
import Donations from "./pages/Donations";
import NGORegister from "./pages/NGORegister";
import NGOLogin from "./pages/NGOLogin";
import DonorRegister from "./pages/DonorRegister";
import DonorLogin from "./pages/DonorLogin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Donor Authentication */}
        <Route path="/donor-register" element={<DonorRegister />} />
        <Route path="/donor-login" element={<DonorLogin />} />

        {/* Donor Dashboard */}
        <Route path="/donor/dashboard" element={<Dashboard />} />

        {/* Donation Pages */}
        <Route path="/add-donation" element={<AddDonation />} />
        <Route path="/donations" element={<Donations />} />

        {/* NGO Authentication */}
        <Route path="/ngo-register" element={<NGORegister />} />
        <Route path="/ngo-login" element={<NGOLogin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
