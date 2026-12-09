// Simple, reusable validators. Each returns an error string or "" (valid).

export const validateEmail = (v) => {
  if (!v.trim()) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email address";
  return "";
};

export const validatePassword = (v) => {
  if (!v) return "Password is required";
  if (v.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "Use at least one letter and one number";
  return "";
};

export const validateName = (v) => {
  if (!v.trim()) return "Name is required";
  if (v.trim().length < 2) return "Name is too short";
  return "";
};

export const validateConfirm = (pw, confirm) => {
  if (!confirm) return "Please confirm your password";
  if (pw !== confirm) return "Passwords do not match";
  return "";
};

export const validateUrl = (v) => {
  const value = v.trim();
  if (!value) return "URL is required";
  if (value.length > 2048) return "URL is too long (max 2048 characters)";
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : `http://${value}`);
    if (!u.hostname.includes(".")) return "Enter a valid domain, e.g. example.com";
  } catch {
    return "Enter a valid URL";
  }
  return "";
};

export const validateMessage = (v) => {
  const value = v.trim();
  if (!value) return "Message is required";
  if (value.length < 10) return "Message must be at least 10 characters";
  if (value.length > 2000) return "Message is too long (max 2000 characters)";
  return "";
};

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
