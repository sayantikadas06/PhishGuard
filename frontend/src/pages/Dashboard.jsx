import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardApi } from "../api/services.js";
import { getErrorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import Spinner from "../components/Spinner.jsx";
import RiskBadge from "../components/RiskBadge.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    dashboardApi.stats().then(setStats).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return <Spinner label="Loading dashboard..." />;

  const pct = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);
  const cards = [
    { label: "Total scans", value: stats.total, cls: "" },
    { label: "Safe", value: stats.safe, cls: "safe" },
    { label: "Suspicious", value: stats.suspicious, cls: "suspicious" },
    { label: "Malicious", value: stats.malicious, cls: "malicious" },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Welcome back, {user?.name}.</p>
        </div>
        <div className="row">
          <Link to="/scan/url" className="btn btn-primary">Scan URL</Link>
          <Link to="/scan/message" className="btn btn-outline">Scan message</Link>
        </div>
      </div>

      <section className="grid grid-4">
        {cards.map((c) => (
          <div key={c.label} className={`card stat ${c.cls}`}>
            <span className="muted">{c.label}</span>
            <strong>{c.value}</strong>
          </div>
        ))}
      </section>

      <section className="grid grid-2">
        <div className="card">
          <h3>Risk breakdown</h3>
          {stats.total === 0 ? (
            <p className="muted">No scans yet. Run your first scan!</p>
          ) : (
            ["safe", "suspicious", "malicious"].map((k) => (
              <div className="bar-row" key={k}>
                <span className="bar-label">{k}</span>
                <div className="bar"><div className={`bar-fill fill-${k}`} style={{ width: `${pct(stats[k])}%` }} /></div>
                <span className="bar-pct">{pct(stats[k])}%</span>
              </div>
            ))
          )}
          <p className="muted small">URL scans: {stats.urlScans} · Message scans: {stats.messageScans}</p>
        </div>

        <div className="card">
          <div className="row between">
            <h3>Recent scans</h3>
            <Link to="/history">View all</Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="muted">Nothing here yet.</p>
          ) : (
            <ul className="recent">
              {stats.recent.map((s) => (
                <li key={s.id}>
                  <Link to={`/history/${s.id}`} className="recent-link">
                    <span className="truncate">{s.type === "url" ? "🔗" : "✉️"} {s.input}</span>
                    <RiskBadge verdict={s.verdict} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
