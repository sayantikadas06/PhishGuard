import RiskBadge from "./RiskBadge.jsx";

const ADVICE = {
  safe: "No major red flags found. Still, stay careful before sharing personal details.",
  suspicious: "Some warning signs found. Avoid clicking links or sharing information until verified.",
  malicious: "High risk! Do not open this link or reply to this message. Report it if possible.",
};

export default function ScanResultCard({ result }) {
  const { type, input, riskScore, verdict, reasons = [], scannedAt } = result;

  return (
    <section className={`result-card result-${verdict}`} aria-live="polite">
      <div className="result-top">
        <div className="gauge" style={{ "--score": riskScore }}>
          <div className="gauge-inner">
            <strong>{riskScore}</strong>
            <small>/ 100</small>
          </div>
        </div>
        <div className="result-summary">
          <div className="result-title">
            <h3>Scan result</h3>
            <RiskBadge verdict={verdict} />
          </div>
          <p className="muted">{ADVICE[verdict]}</p>
          <small className="muted">
            {type === "url" ? "URL scan" : "Message scan"} · {new Date(scannedAt).toLocaleString()}
          </small>
        </div>
      </div>

      <div className="result-input">
        <span className="label">{type === "url" ? "Scanned URL" : "Scanned message"}</span>
        <p className="input-preview">{input}</p>
      </div>

      <div>
        <span className="label">Why this score?</span>
        <ul className="reasons">
          {reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
