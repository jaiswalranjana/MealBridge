
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import AddDonation from "./pages/AddDonation";
import Donations from "./pages/Donations";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/donations" element={<Donations />} />
        <Route path="/add-donation" element={<AddDonation />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
