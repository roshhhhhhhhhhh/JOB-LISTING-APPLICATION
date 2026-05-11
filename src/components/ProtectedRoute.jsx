import { Navigate, useLocation } from "react-router-dom";
import { getLoginPath, getRole, getToken } from "../utils/auth.js";

function ProtectedRoute({ children, allowedRole }) {
  const location = useLocation();
  const token = getToken();
  const role = getRole();

  if (!token) {
    return (
      <Navigate
        to={getLoginPath(allowedRole)}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (allowedRole && role !== allowedRole) {
    return (
      <Navigate
        to="/unauthorized"
        replace
        state={{ message: `This page is only available to ${allowedRole.toLowerCase()} users.` }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
