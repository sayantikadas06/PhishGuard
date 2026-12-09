import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../api/client.js";
import {
  validateName, validateEmail, validatePassword, validateConfirm, hasErrors,
} from "../utils/validators.js";

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const validate = (f = form) => ({
    name: validateName(f.name),
    email: validateEmail(f.email),
    password: validatePassword(f.password),
    confirm: validateConfirm(f.password, f.confirm),
  });

  const onChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (Object.keys(errors).length) setErrors(validate(next));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const errs = validate();
    setErrors(errs);
    if (hasErrors(errs)) return;
    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type, placeholder, autoComplete) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} type={type} value={form[name]} onChange={onChange}
             className={errors[name] ? "invalid" : ""} placeholder={placeholder} autoComplete={autoComplete} />
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h2>Create account</h2>
        <p className="muted">Start scanning links and messages for free.</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        {field("name", "Full name", "text", "Your name", "name")}
        {field("email", "Email", "email", "you@example.com", "email")}
        {field("password", "Password", "password", "Min 8 chars, letters + numbers", "new-password")}
        {field("confirm", "Confirm password", "password", "Repeat password", "new-password")}

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>
        <p className="muted center">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
