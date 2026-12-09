const LABELS = { safe: "Safe", suspicious: "Suspicious", malicious: "Malicious" };

export default function RiskBadge({ verdict }) {
  return <span className={`badge badge-${verdict}`}>{LABELS[verdict] || verdict}</span>;
}
