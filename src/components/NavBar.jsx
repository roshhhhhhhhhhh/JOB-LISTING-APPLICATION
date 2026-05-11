import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  clearAuth,
  getDashboardPath,
  getLoginPath,
  getRole,
  getSignupPath,
  isAuthenticated,
} from "../utils/auth.js";

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = getRole();
  const authenticated = isAuthenticated();

  if (location.pathname.startsWith("/dashboard/buyer")) {
    return null;
  }

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="nav-shell">
      <div className="nav-content">
        <Link className="nav-brand" to="/">
          Supply Chain App
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          {authenticated ? (
            <>
              <Link to={getDashboardPath(role)}>Dashboard</Link>
              {role === "BUYER" ? <Link to="/products">Products</Link> : null}
              {role === "BUYER" ? <Link to="/orders">My Orders</Link> : null}
              {role === "BUYER" ? <Link to="/cart" aria-label="Open cart">Cart</Link> : null}
              <button type="button" className="nav-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to={getLoginPath("BUYER")}>Buyer Login</Link>
              <Link to={getLoginPath("SUPPLIER")}>Supplier Login</Link>
              <Link to={getSignupPath("SUPPLIER")}>Supplier Signup</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
