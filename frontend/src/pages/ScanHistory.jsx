import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { scanApi } from "../api/services.js";
import { getErrorMessage } from "../api/client.js";
import Spinner from "../components/Spinner.jsx";
import RiskBadge from "../components/RiskBadge.jsx";

export default function ScanHistory() {
  const [scans, setScans] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [verdict, setVerdict] = useState("all");

  useEffect(() => {
    scanApi.history().then(setScans).catch((e) => setError(getErrorMessage(e)));
  }, []);

  const filtered = useMemo(() => {
    if (!scans) return [];
    return scans.filter(
      (s) =>
        (type === "all" || s.type === type) &&
        (verdict === "all" || s.verdict === verdict) &&
        s.input.toLowerCase().includes(query.toLowerCase())
    );
  }, [scans, query, type, verdict]);

  const remove = async (id) => {
    if (!window.confirm("Delete this scan?")) return;
    try {
      await scanApi.remove(id);
      setScans((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  if (!scans && !error) return <Spinner label="Loading history..." />;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Scan history</h1>
          <p className="muted">{scans?.length || 0} total scans</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card filters">
        <input placeholder="Search input..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option>
          <option value="url">URL</option>
          <option value="message">Message</option>
        </select>
        <select value={verdict} onChange={(e) => setVerdict(e.target.value)}>
          <option value="all">All results</option>
          <option value="safe">Safe</option>
          <option value="suspicious">Suspicious</option>
          <option value="malicious">Malicious</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card center muted">No scans found.</div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Type</th><th>Input</th><th>Score</th><th>Result</th><th>Date</th><th /></tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td data-label="Type">{s.type === "url" ? "🔗 URL" : "✉️ Message"}</td>
                  <td data-label="Input" className="cell-input"><span className="truncate">{s.input}</span></td>
                  <td data-label="Score">{s.riskScore}</td>
                  <td data-label="Result"><RiskBadge verdict={s.verdict} /></td>
                  <td data-label="Date">{new Date(s.scannedAt).toLocaleDateString()}</td>
                  <td className="actions">
                    <Link to={`/history/${s.id}`} className="btn btn-outline btn-sm">View</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(s.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
