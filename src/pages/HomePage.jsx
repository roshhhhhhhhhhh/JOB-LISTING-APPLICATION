import { Link } from "react-router-dom";
import {
  clearAuth,
  getDashboardPath,
  getRole,
  isAuthenticated,
} from "../utils/auth.js";

function HomePage() {
  const role = getRole();
  const authenticated = isAuthenticated();

  return (
    <div className="home-page">
      <div className="status-card">
        <p className="eyebrow">Supply Chain Control Center</p>
        <h1>Choose your marketplace workspace</h1>
        <p>
          Access the platform as a buyer or supplier through separate secured authentication
          flows built for procurement and fulfillment teams.
        </p>

        <div className="hero-actions hero-actions--stacked">
          <Link className="primary-link" to="/login/buyer">
            Continue as Buyer
          </Link>
          <Link className="secondary-link" to="/login/supplier">
            Continue as Supplier
          </Link>
        </div>

        <div className="home-auth-grid">
          <article className="home-auth-card">
            <p className="section-label">Buyer access</p>
            <h2>Source inventory and place orders</h2>
            <p>Browse products, manage cart, check out, and track supplier order progress.</p>
            <div className="inline-actions">
              <Link className="primary-link" to="/login/buyer">
                Buyer Login
              </Link>
              <Link className="secondary-link" to="/signup/buyer">
                Buyer Signup
              </Link>
            </div>
          </article>

          <article className="home-auth-card">
            <p className="section-label">Supplier access</p>
            <h2>Manage catalog and fulfill demand</h2>
            <p>
              Maintain products, respond to orders, update stock, and monitor supplier activity.
            </p>
            <div className="inline-actions">
              <Link className="primary-link" to="/login/supplier">
                Supplier Login
              </Link>
              <Link className="secondary-link" to="/signup/supplier">
                Supplier Signup
              </Link>
            </div>
          </article>
        </div>

        {authenticated ? (
          <div className="home-session-card">
            <p className="section-label">Active session</p>
            <h3>You are signed in as {role.toLowerCase()}.</h3>
            <div className="inline-actions">
              <Link className="primary-link" to={getDashboardPath(role)}>
                Open Dashboard
              </Link>
              <button
                type="button"
                className="ghost-button"
                onClick={() => {
                  clearAuth();
                  window.location.reload();
                }}
              >
                Logout
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default HomePage;
