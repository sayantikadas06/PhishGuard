import { useState } from "react";
import { scanApi } from "../api/services.js";
import { getErrorMessage } from "../api/client.js";
import { validateMessage } from "../utils/validators.js";
import ScanResultCard from "../components/ScanResultCard.jsx";

const MAX = 2000;

export default function ScanMessage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const err = validateMessage(message);
    setError(err);
    if (err) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await scanApi.scanMessage(message.trim()));
    } catch (e2) {
      setApiError(getErrorMessage(e2));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setMessage(""); setResult(null); setError(""); setApiError(""); };

  return (
    <div className="page-narrow">
      <h1>Message Scanner</h1>
      <p className="muted">Paste a suspicious SMS, WhatsApp or email text to check for scam patterns.</p>

      <form className="card" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span>Message text</span>
          <textarea rows={7} value={message} maxLength={MAX}
                    placeholder="Paste the message here..."
                    className={error ? "invalid" : ""}
                    onChange={(e) => { setMessage(e.target.value); if (error) setError(validateMessage(e.target.value)); }} />
          <div className="field-foot">
            {error ? <small className="error">{error}</small> : <span />}
            <small className="muted">{message.length}/{MAX}</small>
          </div>
        </label>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <div className="row">
          <button className="btn btn-primary" disabled={loading}>{loading ? "Scanning..." : "Scan message"}</button>
          {(message || result) && <button type="button" className="btn btn-outline" onClick={reset} disabled={loading}>Clear</button>}
        </div>
      </form>

      {loading && <div className="card skeleton">Analyzing message…</div>}
      {result && <ScanResultCard result={result} />}
    </div>
  );
}
