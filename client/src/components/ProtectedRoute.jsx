import { Navigate } from "react-router-dom";
import { getLoginPath, isAuthenticated } from "../utils/auth";

function ProtectedRoute({ children, role }) {
  if (!isAuthenticated(role)) {
    return <Navigate to={getLoginPath(role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
