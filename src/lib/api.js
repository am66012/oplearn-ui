import axios from "axios";

/**
 * API client. In dev, Vite proxies /api → AMJ-CORE (localhost:4000), so the session cookie is
 * same-origin. In production, serve the API under the same domain or set VITE_API_URL.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  withCredentials: true,
  timeout: 15000,
});

/** Human-readable message from an API error (NestJS shape: { message: string | string[] }). */
export function getApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (error.code === "ECONNABORTED") return "The server took too long to respond.";
  if (!error.response) return "Can't reach the server. Check your connection.";
  const msg = error.response.data?.message;
  if (Array.isArray(msg)) return msg[0];
  if (typeof msg === "string") return msg;
  return fallback;
}
