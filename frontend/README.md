# ScanGuard – React Frontend (Module 1)

URL Scanner + Message Scanner frontend. Stack: React 18, Vite, React Router v6, Axios, plain CSS.

## Run

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
```

## Mock mode vs real backend

`.env`:

```
VITE_API_URL=https://localhost:5001/api
VITE_USE_MOCK=true     # false = real backend
```

- `true`: built-in mock backend (localStorage + simple heuristic scoring). Backend ready na thakleo full app cholbe.
- `false`: Axios real API call kore. Kono UI change lagbe na.

## Pages (14-day plan mapping)

| Day | Feature | File |
|---|---|---|
| 1 | Project setup | `package.json`, `vite.config.js`, `src/main.jsx` |
| 2 | Navigation + homepage | `components/Navbar.jsx`, `pages/Home.jsx` |
| 3 | URL scanner form | `pages/ScanUrl.jsx` |
| 4 | Message scanner form | `pages/ScanMessage.jsx` |
| 5 | Login / Register | `pages/Login.jsx`, `pages/Register.jsx`, `context/AuthContext.jsx` |
| 6 | Dashboard | `pages/Dashboard.jsx` |
| 7 | Scan result design | `components/ScanResultCard.jsx`, `RiskBadge.jsx` |
| 8 | Scan history | `pages/ScanHistory.jsx`, `pages/ScanDetail.jsx` |
| 9 | Form validation | `utils/validators.js` |
| 10 | Axios API connection | `api/client.js`, `api/services.js` |
| 11 | Actual scan results | `ScanResultCard` fed by `scanApi` |
| 12 | Responsive design | `styles.css` media queries |
| 13 | Testing checklist | below |
| 14 | Integration | `App.jsx` routes + `ProtectedRoute` |

## API contract (for the backend)

```
POST   /auth/login        { email, password }        -> { token, user:{id,name,email} }
POST   /auth/register     { name, email, password }  -> { token, user }
POST   /scan/url          { url }                    -> ScanResult
POST   /scan/message      { message }                -> ScanResult
GET    /scan/history                                 -> ScanResult[]
GET    /scan/{id}                                    -> ScanResult
DELETE /scan/{id}
GET    /dashboard/stats                              -> { total, safe, suspicious, malicious, urlScans, messageScans, recent: ScanResult[] }

ScanResult = { id, type: "url"|"message", input, riskScore: 0-100,
               verdict: "safe"|"suspicious"|"malicious", reasons: string[], scannedAt }
```

JWT is sent as `Authorization: Bearer <token>`. Backend e CORS allow korte hobe `http://localhost:5173`.

## UI testing checklist (Day 13)

- [ ] Register with invalid email / short password / mismatched confirm shows errors
- [ ] Duplicate email shows API error
- [ ] Login wrong password shows error; correct login goes to dashboard
- [ ] Opening `/dashboard` while logged out redirects to `/login`
- [ ] URL scan: empty, `abc`, valid URL, `http://192.168.1.1/login`
- [ ] Message scan: < 10 chars error, scam-like text gives high score
- [ ] History: search, filters, view, delete
- [ ] Mobile width (375px): hamburger menu works, history table stacks, no horizontal scroll
- [ ] Logout clears session
