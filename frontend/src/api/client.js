import axios from "axios";

export const TOKEN_KEY = "scanguard_token";
export const USER_KEY = "scanguard_user";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://localhost:5001/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error handling
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      if (!["/login", "/register"].includes(window.location.pathname)) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

// Turn any error into a readable message
export const getErrorMessage = (err) =>
  err?.response?.data?.message ||
  err?.response?.data?.title ||
  err?.message ||
  "Something went wrong. Please try again.";

export default client;
