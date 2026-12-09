import client from "./client.js";
import * as mock from "./mock.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

/*
 * Expected backend endpoints (ASP.NET Core):
 *   POST   /auth/login        { email, password }        -> { token, user }
 *   POST   /auth/register     { name, email, password }  -> { token, user }
 *   POST   /scan/url          { url }                    -> ScanResult
 *   POST   /scan/message      { message }                -> ScanResult
 *   GET    /scan/history                                 -> ScanResult[]
 *   GET    /scan/{id}                                    -> ScanResult
 *   DELETE /scan/{id}
 *   GET    /dashboard/stats                              -> Stats
 *
 * ScanResult = { id, type: "url"|"message", input, riskScore (0-100),
 *                verdict: "safe"|"suspicious"|"malicious", reasons: string[], scannedAt }
 */

export const authApi = {
  login: (data) => (USE_MOCK ? mock.login(data) : client.post("/auth/login", data).then((r) => r.data)),
  register: (data) => (USE_MOCK ? mock.register(data) : client.post("/auth/register", data).then((r) => r.data)),
};

export const scanApi = {
  scanUrl: (url) => (USE_MOCK ? mock.scanUrl(url) : client.post("/scan/url", { url }).then((r) => r.data)),
  scanMessage: (message) =>
    USE_MOCK ? mock.scanMessage(message) : client.post("/scan/message", { message }).then((r) => r.data),
  history: () => (USE_MOCK ? mock.getHistory() : client.get("/scan/history").then((r) => r.data)),
  getById: (id) => (USE_MOCK ? mock.getScan(id) : client.get(`/scan/${id}`).then((r) => r.data)),
  remove: (id) => (USE_MOCK ? mock.deleteScan(id) : client.delete(`/scan/${id}`).then((r) => r.data)),
};

export const dashboardApi = {
  stats: () => (USE_MOCK ? mock.getStats() : client.get("/dashboard/stats").then((r) => r.data)),
};

export const isMockMode = USE_MOCK;
