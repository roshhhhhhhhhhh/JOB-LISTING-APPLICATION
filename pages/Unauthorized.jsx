import { Link, useLocation } from "react-router-dom";

function Unauthorized() {
  const location = useLocation();
  const message = location.state?.message || "You do not have permission to view this page.";

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-kicker">Access Restricted</p>
        <h1>Unauthorized</h1>
        <p className="auth-copy">{message}</p>
        <p className="auth-footer">
          <Link to="/login">Return to login</Link>
        </p>
      </div>
    </div>
  );
}

export default Unauthorized;
