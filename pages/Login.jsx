import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { loginUser } from "../api.js";
import {
  getDashboardPath,
  getRole,
  isAuthenticated,
  saveAuth,
} from "../utils/auth.js";

const ROLE_COPY = {
  BUYER: {
    title: "Buyer Login",
    subtitle: "Sign in to browse products, manage cart, and place purchase orders.",
    otherRoleLabel: "Supplier Login",
    otherRolePath: "/login/supplier",
    signupLabel: "Create buyer account",
    signupPath: "/signup/buyer",
  },
  SUPPLIER: {
    title: "Supplier Login",
    subtitle: "Sign in to manage catalog, orders, inventory, and supplier operations.",
    otherRoleLabel: "Buyer Login",
    otherRolePath: "/login/buyer",
    signupLabel: "Create supplier account",
    signupPath: "/signup/supplier",
  },
};

function normalizeRequestedRole(roleParam) {
  return String(roleParam || "").toUpperCase() === "SUPPLIER" ? "SUPPLIER" : "BUYER";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { roleType } = useParams();
  const authRole = normalizeRequestedRole(roleType);
  const copy = useMemo(() => ROLE_COPY[authRole], [authRole]);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = `${copy.title} | Supply Chain`;
  }, [copy.title]);

  if (isAuthenticated()) {
    return <Navigate to={getDashboardPath(getRole())} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await loginUser(formData);

      if (String(response.role || "").toUpperCase() !== authRole) {
        throw new Error(
          authRole === "BUYER"
            ? "This account is registered as a supplier. Use the supplier login."
            : "This account is registered as a buyer. Use the buyer login.",
        );
      }

      saveAuth(response.token, response.role, response);
      navigate(location.state?.from || getDashboardPath(response.role), { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Unable to log in right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-kicker">Supply Chain Platform</p>
        <h1>{copy.title}</h1>
        <p className="auth-copy">{copy.subtitle}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          {error ? <p className="auth-error">{error}</p> : null}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : copy.title}
          </button>
        </form>

        <div className="auth-footer auth-footer--stacked">
          <Link to={copy.signupPath}>{copy.signupLabel}</Link>
          <Link to={copy.otherRolePath}>{copy.otherRoleLabel}</Link>
          <Link to="/">Back to role selection</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
