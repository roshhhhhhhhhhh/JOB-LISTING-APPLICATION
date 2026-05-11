import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { signupUser } from "../api.js";
import { getDashboardPath, getRole, isAuthenticated } from "../utils/auth.js";

const ROLE_COPY = {
  BUYER: {
    title: "Buyer Signup",
    subtitle: "Create a buyer account to source products, manage cart, and track orders.",
    loginLabel: "Already have a buyer account?",
    loginPath: "/login/buyer",
  },
  SUPPLIER: {
    title: "Supplier Signup",
    subtitle: "Create a supplier account to manage inventory and fulfill marketplace orders.",
    loginLabel: "Already have a supplier account?",
    loginPath: "/login/supplier",
  },
};

function normalizeRequestedRole(roleParam) {
  return String(roleParam || "").toUpperCase() === "SUPPLIER" ? "SUPPLIER" : "BUYER";
}

function Signup() {
  const navigate = useNavigate();
  const { roleType } = useParams();
  const role = normalizeRequestedRole(roleType);
  const copy = useMemo(() => ROLE_COPY[role], [role]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    address: "",
    companyName: "",
    businessId: "",
    role,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = `${copy.title} | Supply Chain`;
  }, [copy.title]);

  useEffect(() => {
    setFormData((current) => ({
      ...current,
      role,
    }));
  }, [role]);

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
      await signupUser(formData);
      navigate(copy.loginPath, { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Unable to sign up right now.");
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
            type="text"
            name="name"
            placeholder={role === "SUPPLIER" ? "Primary contact name" : "Full name"}
            value={formData.name}
            onChange={handleChange}
            required
          />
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
          <input
            type="text"
            name="phoneNumber"
            placeholder="Phone number"
            value={formData.phoneNumber}
            onChange={handleChange}
          />
          <input
            type="text"
            name="address"
            placeholder="Business address"
            value={formData.address}
            onChange={handleChange}
          />
          {role === "SUPPLIER" ? (
            <>
              <input
                type="text"
                name="companyName"
                placeholder="Company name"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="businessId"
                placeholder="Business ID / GST"
                value={formData.businessId}
                onChange={handleChange}
                required
              />
            </>
          ) : null}
          {error ? <p className="auth-error">{error}</p> : null}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : copy.title}
          </button>
        </form>

        <div className="auth-footer auth-footer--stacked">
          <span>
            {copy.loginLabel} <Link to={copy.loginPath}>Login</Link>
          </span>
          <Link to="/">Back to role selection</Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;
