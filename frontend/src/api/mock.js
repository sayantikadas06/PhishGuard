// Mock backend stored in localStorage. Used when VITE_USE_MOCK=true.
// Same shapes as the real API, so switching to the real backend needs no UI change.

const USERS = "sg_mock_users";
const SCANS = "sg_mock_scans";
const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));
const read = (k) => JSON.parse(localStorage.getItem(k) || "[]");
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const currentEmail = () => JSON.parse(localStorage.getItem("scanguard_user") || "{}").email;
const fail = (message, status = 400) => {
  const e = new Error(message);
  e.response = { status, data: { message } };
  throw e;
};

// ---------- Auth ----------
export async function login({ email, password }) {
  await delay();
  const u = read(USERS).find((x) => x.email === email.toLowerCase() && x.password === password);
  if (!u) fail("Invalid email or password", 401);
  return { token: `mock-${u.id}`, user: { id: u.id, name: u.name, email: u.email } };
}

export async function register({ name, email, password }) {
  await delay();
  const users = read(USERS);
  if (users.some((x) => x.email === email.toLowerCase())) fail("Email already registered", 409);
  const u = { id: Date.now(), name, email: email.toLowerCase(), password };
  write(USERS, [...users, u]);
  return { token: `mock-${u.id}`, user: { id: u.id, name, email: u.email } };
}

// ---------- Heuristic scoring ----------
const SUSPICIOUS_TLDS = [".xyz", ".top", ".click", ".tk", ".ml", ".gq", ".work", ".zip"];
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly"];
const KEYWORDS = ["login", "verify", "secure", "account", "update", "bank", "wallet", "free", "bonus", "password"];

function verdictFor(score) {
  return score >= 70 ? "malicious" : score >= 35 ? "suspicious" : "safe";
}

function scoreUrl(raw) {
  const reasons = [];
  let score = 5;
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `http://${raw}`);
  } catch {
    return { score: 50, reasons: ["URL could not be parsed"] };
  }
  const host = url.hostname.toLowerCase();
  if (url.protocol === "http:") { score += 15; reasons.push("Connection is not encrypted (HTTP)"); }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) { score += 30; reasons.push("Uses a raw IP address instead of a domain"); }
  if (SUSPICIOUS_TLDS.some((t) => host.endsWith(t))) { score += 20; reasons.push("Domain uses a high-risk extension"); }
  if (SHORTENERS.includes(host)) { score += 15; reasons.push("Shortened link hides the real destination"); }
  if (host.split(".").length > 4) { score += 10; reasons.push("Unusually many subdomains"); }
  if (host.includes("-") && host.split("-").length > 2) { score += 10; reasons.push("Domain contains many hyphens"); }
  if (raw.includes("@")) { score += 15; reasons.push("URL contains '@' which can disguise the real host"); }
  const hits = KEYWORDS.filter((k) => (host + url.pathname).toLowerCase().includes(k));
  if (hits.length) { score += Math.min(25, hits.length * 8); reasons.push(`Sensitive keywords found: ${hits.join(", ")}`); }
  if (raw.length > 100) { score += 8; reasons.push("Very long URL"); }
  if (!reasons.length) reasons.push("No common phishing indicators found");
  return { score: Math.min(100, score), reasons };
}

function scoreMessage(text) {
  const reasons = [];
  let score = 5;
  const t = text.toLowerCase();
  const checks = [
    [/urgent|immediately|within 24 hours|act now|last warning/, 20, "Creates false urgency"],
    [/verify your (account|identity|details)|confirm your (account|password)/, 25, "Asks you to verify account details"],
    [/otp|pin|cvv|password/, 20, "Asks for sensitive credentials"],
    [/you (have )?won|lottery|prize|reward|cashback|free gift/, 25, "Promises a prize or reward"],
    [/account.*(blocked|suspended|locked)|kyc/, 20, "Threatens account suspension / KYC update"],
    [/https?:\/\/\S+|bit\.ly|tinyurl/, 15, "Contains a link"],
    [/send money|transfer|gift card|bitcoin|crypto/, 15, "Requests money or crypto"],
  ];
  checks.forEach(([re, pts, why]) => { if (re.test(t)) { score += pts; reasons.push(why); } });
  if (/[A-Z]{6,}/.test(text)) { score += 5; reasons.push("Excessive capital letters"); }
  if (!reasons.length) reasons.push("No common scam patterns found");
  return { score: Math.min(100, score), reasons };
}

function saveScan(type, input, { score, reasons }) {
  const scan = {
    id: String(Date.now()),
    type,
    input,
    riskScore: score,
    verdict: verdictFor(score),
    reasons,
    owner: currentEmail(),
    scannedAt: new Date().toISOString(),
  };
  write(SCANS, [scan, ...read(SCANS)]);
  return scan;
}

const mine = () => read(SCANS).filter((s) => s.owner === currentEmail());

// ---------- Scans ----------
export async function scanUrl(url) {
  await delay(900);
  return saveScan("url", url, scoreUrl(url));
}

export async function scanMessage(message) {
  await delay(900);
  return saveScan("message", message, scoreMessage(message));
}

export async function getHistory() {
  await delay(400);
  return mine();
}

export async function getScan(id) {
  await delay(300);
  const s = mine().find((x) => x.id === id);
  if (!s) fail("Scan not found", 404);
  return s;
}

export async function deleteScan(id) {
  await delay(200);
  write(SCANS, read(SCANS).filter((s) => !(s.id === id && s.owner === currentEmail())));
  return { success: true };
}

export async function getStats() {
  await delay(400);
  const list = mine();
  const count = (v) => list.filter((s) => s.verdict === v).length;
  return {
    total: list.length,
    safe: count("safe"),
    suspicious: count("suspicious"),
    malicious: count("malicious"),
    urlScans: list.filter((s) => s.type === "url").length,
    messageScans: list.filter((s) => s.type === "message").length,
    recent: list.slice(0, 5),
  };
}
