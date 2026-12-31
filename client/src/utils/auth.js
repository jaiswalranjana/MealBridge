const AUTH_KEYS = {
  donor: {
    token: "donorToken",
    details: "donorDetails",
    loginPath: "/donor-login"
  },
  ngo: {
    token: "ngoToken",
    details: "ngoDetails",
    loginPath: "/ngo-login"
  }
};

export const getToken = (role) => {
  const keys = AUTH_KEYS[role];
  return keys ? localStorage.getItem(keys.token) : null;
};

export const getUser = (role) => {
  const keys = AUTH_KEYS[role];
  if (!keys) return null;

  try {
    const raw = localStorage.getItem(keys.details);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuth = (role, token, user) => {
  const keys = AUTH_KEYS[role];
  if (!keys) return;

  localStorage.setItem(keys.token, token);
  localStorage.setItem(keys.details, JSON.stringify(user));
};

export const updateStoredUser = (role, user) => {
  const keys = AUTH_KEYS[role];
  if (!keys) return;

  localStorage.setItem(keys.details, JSON.stringify(user));
};

export const clearAuth = (role) => {
  const keys = AUTH_KEYS[role];
  if (!keys) return;

  localStorage.removeItem(keys.token);
  localStorage.removeItem(keys.details);
};

export const getLoginPath = (role) => {
  return AUTH_KEYS[role]?.loginPath || "/";
};

export const decodeTokenPayload = (token) => {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

export const isTokenExpired = (token) => {
  const payload = decodeTokenPayload(token);
  if (!payload || typeof payload.exp !== "number") {
    return true;
  }

  return Date.now() >= payload.exp * 1000;
};

export const isAuthenticated = (role) => {
  const token = getToken(role);
  if (!token) return false;

  const payload = decodeTokenPayload(token);
  if (!payload || payload.role !== role || isTokenExpired(token)) {
    clearAuth(role);
    return false;
  }

  return true;
};
