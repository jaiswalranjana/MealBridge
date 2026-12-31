import axios from "axios";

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

  if (localStorage.getItem("donorToken")) {
    return "donor";
  }

  if (localStorage.getItem("ngoToken")) {
    return "ngo";
  }

  return null;
};

api.interceptors.request.use(
  (config) => {
    if (!config.headers.Authorization) {
      const role = getRoleForRequest(config);
      if (role) {
        const token = localStorage.getItem(
          role === "donor" ? "donorToken" : "ngoToken"
        );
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
      if (role === "donor") {
        localStorage.removeItem("donorToken");
        localStorage.removeItem("donorDetails");
        window.location.assign("/donor-login");
      } else if (role === "ngo") {
        localStorage.removeItem("ngoToken");
        localStorage.removeItem("ngoDetails");
        window.location.assign("/ngo-login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
