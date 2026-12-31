import axios from "axios";
import { clearAuth, getLoginPath, getToken } from "../utils/auth";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json"
  }
});

const getRoleForRequest = (config) => {
  if (config?.authRole === "donor" || config?.authRole === "ngo") {
    return config.authRole;
  }

  if (typeof window !== "undefined" && window.location.pathname.startsWith("/ngo")) {
    return "ngo";
  }

  if (getToken("donor")) {
    return "donor";
  }

  if (getToken("ngo")) {
    return "ngo";
  }

  return null;
};

api.interceptors.request.use(
  (config) => {
    if (!config.headers.Authorization) {
      const role = getRoleForRequest(config);
      if (role) {
        const token = getToken(role);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isAuthAttempt =
      requestUrl.includes("/login") || requestUrl.includes("/register");

    if (status === 401 && !isAuthAttempt && typeof window !== "undefined") {
      const role = getRoleForRequest(error.config);
      if (role) {
        clearAuth(role);
        window.location.assign(getLoginPath(role));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
