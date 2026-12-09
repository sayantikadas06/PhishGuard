import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { scanApi } from "../api/services.js";
import { getErrorMessage } from "../api/client.js";
import Spinner from "../components/Spinner.jsx";
import ScanResultCard from "../components/ScanResultCard.jsx";

export default function ScanDetail() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    scanApi.getById(id).then(setScan).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  return (
    <div className="page-narrow">
      <Link to="/history">← Back to history</Link>
      {error && <div className="alert alert-error" style={{ marginTop: 16 }}>{error}</div>}
      {!scan && !error && <Spinner label="Loading scan..." />}
      {scan && <ScanResultCard result={scan} />}
    </div>
  );
}
