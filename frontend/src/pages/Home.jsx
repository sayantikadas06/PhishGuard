import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
  { icon: "🔗", title: "URL Scanner", text: "Check any link for phishing signs before you click it." },
  { icon: "✉️", title: "Message Scanner", text: "Paste an SMS or email and detect scam patterns instantly." },
  { icon: "📊", title: "Dashboard", text: "Track your scans and risk levels in one place." },
  { icon: "🕘", title: "Scan History", text: "Review, search and manage all your past scans." },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <section className="hero">
        <h1>Detect scams & phishing <span className="accent">before they hurt you</span></h1>
        <p className="muted hero-text">
          Scan suspicious links and messages in seconds and get a clear risk score with reasons.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <>
              <Link to="/scan/url" className="btn btn-primary">Scan a URL</Link>
              <Link to="/scan/message" className="btn btn-outline">Scan a message</Link>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">Get started free</Link>
              <Link to="/login" className="btn btn-outline">Login</Link>
            </>
          )}
        </div>
      </section>

      <section className="grid grid-4">
        {FEATURES.map((f) => (
          <div className="card feature" key={f.title}>
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p className="muted">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="card how">
        <h2>How it works</h2>
        <ol className="steps">
          <li><strong>Paste</strong> a URL or message</li>
          <li><strong>Scan</strong> and get a risk score from 0 to 100</li>
          <li><strong>Decide</strong> safely using the reasons shown</li>
        </ol>
      </section>
    </>
  );
}
