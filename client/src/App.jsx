import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import AddDonation from "./pages/AddDonation";
import Donations from "./pages/Donations";
import NGORegister from "./pages/NGORegister";
import NGOLogin from "./pages/NGOLogin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add-donation" element={<AddDonation />} />
        <Route path="/donations" element={<Donations />} />
        <Route path="/ngo-register" element={<NGORegister />} />
        <Route path="/ngo-login" element={<NGOLogin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;