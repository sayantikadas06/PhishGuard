import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { isMockMode } from "../api/services.js";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <>
      {isMockMode && <div className="mock-banner">Demo mode: data is stored in your browser only</div>}
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand" onClick={close}>🛡️ ScanGuard</Link>
          <button className="menu-btn" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
            {open ? "✕" : "☰"}
          </button>
          <nav className={`nav-links ${open ? "open" : ""}`}>
            <NavLink to="/" end onClick={close}>Home</NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>
                <NavLink to="/scan/url" onClick={close}>Scan URL</NavLink>
                <NavLink to="/scan/message" onClick={close}>Scan Message</NavLink>
                <NavLink to="/history" onClick={close}>History</NavLink>
                <span className="nav-user">Hi, {user?.name?.split(" ")[0]}</span>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={close}>Login</NavLink>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={close}>Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
