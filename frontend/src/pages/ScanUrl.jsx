import { useState } from "react";
import { scanApi } from "../api/services.js";
import { getErrorMessage } from "../api/client.js";
import { validateUrl } from "../utils/validators.js";
import ScanResultCard from "../components/ScanResultCard.jsx";

export default function ScanUrl() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const err = validateUrl(url);
    setError(err);
    if (err) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await scanApi.scanUrl(url.trim()));
    } catch (e2) {
      setApiError(getErrorMessage(e2));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setUrl(""); setResult(null); setError(""); setApiError(""); };

  return (
    <div className="page-narrow">
      <h1>URL Scanner</h1>
      <p className="muted">Paste a link to check if it looks like phishing or malware.</p>

      <form className="card" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span>Website URL</span>
          <input type="text" value={url} placeholder="https://example.com/login"
                 className={error ? "invalid" : ""}
                 onChange={(e) => { setUrl(e.target.value); if (error) setError(validateUrl(e.target.value)); }} />
          {error && <small className="error">{error}</small>}
        </label>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <div className="row">
          <button className="btn btn-primary" disabled={loading}>{loading ? "Scanning..." : "Scan URL"}</button>
          {(url || result) && <button type="button" className="btn btn-outline" onClick={reset} disabled={loading}>Clear</button>}
        </div>
      </form>

      {loading && <div className="card skeleton">Analyzing link…</div>}
      {result && <ScanResultCard result={result} />}
    </div>
  );
}
