const TOKEN_KEY = "token";
const ROLE_KEY = "authRole";
const USER_KEY = "authUser";

export function normalizeRole(role) {
  return String(role || "").toUpperCase().replace(/^ROLE_/, "").trim();
}

export function saveAuth(token, role, user = {}) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, normalizeRole(role));
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({
      userId: user.userId ?? user.id ?? null,
      name: user.name ?? "",
      email: user.email ?? "",
      phoneNumber: user.phoneNumber ?? "",
      companyName: user.companyName ?? "",
      role: normalizeRole(role),
    }),
  );
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getRole() {
  return normalizeRole(localStorage.getItem(ROLE_KEY));
}

export function getAuthUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "{}");
  } catch {
    return {};
  }
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function getDashboardPath(role) {
  return normalizeRole(role) === "SUPPLIER" ? "/dashboard/supplier" : "/dashboard/buyer";
}

export function getLoginPath(role) {
  return normalizeRole(role) === "SUPPLIER" ? "/login/supplier" : "/login/buyer";
}

export function getSignupPath(role) {
  return normalizeRole(role) === "SUPPLIER" ? "/signup/supplier" : "/signup/buyer";
}
