import axios from "axios";

/**
 * En développement : requêtes via le proxy Vite `/api` → json-server (évite CORS 5173→3001).
 * En production / preview : URL absolue depuis `.env`.
 */
export const JSON_SERVER_BASE_URL = import.meta.env.DEV
  ? "/api"
  : import.meta.env.VITE_JSON_SERVER_BASE_URL || "http://localhost:3001";

export const jsonServerClient = axios.create({
  baseURL: JSON_SERVER_BASE_URL,
  headers: { "Content-Type": "application/json" },
});
