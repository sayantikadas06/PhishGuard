import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../api/client.js";
import { validateEmail, validatePassword, hasErrors } from "../utils/validators.js";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const validate = (f = form) => ({
    email: validateEmail(f.email),
    password: f.password ? "" : "Password is required",
  });

  const onChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (errors[e.target.name]) setErrors(validate(next));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const errs = validate();
    setErrors(errs);
    if (hasErrors(errs)) return;
    setLoading(true);
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h2>Welcome back</h2>
        <p className="muted">Login to continue scanning.</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <label className="field">
          <span>Email</span>
          <input name="email" type="email" value={form.email} onChange={onChange}
                 className={errors.email ? "invalid" : ""} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <small className="error">{errors.email}</small>}
        </label>

        <label className="field">
          <span>Password</span>
          <input name="password" type="password" value={form.password} onChange={onChange}
                 className={errors.password ? "invalid" : ""} placeholder="Your password" autoComplete="current-password" />
          {errors.password && <small className="error">{errors.password}</small>}
        </label>

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="muted center">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
