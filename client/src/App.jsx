
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import AddDonation from "./pages/AddDonation";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add-donation" element={<AddDonation />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
