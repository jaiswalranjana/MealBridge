
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem(
    role === "donor" ? "donorToken" : "ngoToken"
  );

  if (!token) {
    return (
      <Navigate
        to={role === "donor" ? "/donor-login" : "/ngo-login"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
