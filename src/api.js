import { clearAuth, getLoginPath, getRole, getToken } from "./utils/auth.js";

const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:8081";
const API_BASE_URL = `${API_ORIGIN}/api`;

async function parseResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.headers || {}),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const requestUrl = `${API_BASE_URL}${path}`;
  const response = await fetch(requestUrl, {
    ...options,
    headers,
  });
  const data = await parseResponse(response);

  console.log("API Response:", {
    url: requestUrl,
    method: options.method || "GET",
    status: response.status,
    data,
  });

  if (response.status === 401) {
    const loginPath = getLoginPath(getRole());
    clearAuth();
    window.location.href = loginPath;
    const unauthorizedError = new Error("Your session has expired. Please log in again.");
    unauthorizedError.status = 401;
    throw unauthorizedError;
  }

  if (!response.ok) {
    const errorMessage =
      (typeof data === "object" && data?.message) ||
      (typeof data === "string" && data) ||
      "API failed";
    const error = new Error(errorMessage);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data ?? {};
}

export function signupUser(payload) {
  return apiRequest("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getProducts() {
  return apiRequest("/products", { method: "GET" });
}

export function getSupplierProducts() {
  return apiRequest("/products/mine", { method: "GET" });
}

export function addProduct(product) {
  return apiRequest("/products", {
    method: "POST",
    body: JSON.stringify(product),
  });
}

export function updateProduct(id, product) {
  return apiRequest(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(product),
  });
}

export function deleteProduct(id) {
  return apiRequest(`/products/${id}`, {
    method: "DELETE",
  });
}

export function getBuyerDashboard() {
  return apiRequest("/dashboard/buyer", { method: "GET" });
}

export function getSupplierDashboard() {
  return apiRequest("/dashboard/supplier", { method: "GET" });
}

export function createOrder(orderPayload) {
  return placeOrder(orderPayload);
}

export function placeOrder(orderPayload) {
  return apiRequest("/orders", {
    method: "POST",
    body: JSON.stringify(orderPayload),
  });
}

export function checkoutCart(payload) {
  return apiRequest("/orders/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getOrders() {
  return getBuyerOrders(0);
}

export function getBuyerOrders(buyerId = 0) {
  return apiRequest(`/orders/buyer/${buyerId}`, { method: "GET" });
}

export function getSupplierOrders(supplierId) {
  return apiRequest(`/orders/supplier/${supplierId ?? 0}`, { method: "GET" });
}

export function getAuthenticatedOrders() {
  return apiRequest("/orders", { method: "GET" });
}

export function addToCart(cartItem) {
  return apiRequest("/cart", {
    method: "POST",
    body: JSON.stringify(cartItem),
  });
}

export function getCart(buyerId = 0) {
  return apiRequest(`/cart/${buyerId}`, { method: "GET" });
}

export function updateCartItem(id, cartItem) {
  return apiRequest(`/cart/${id}`, {
    method: "PUT",
    body: JSON.stringify(cartItem),
  });
}

export function deleteCartItem(id) {
  return apiRequest(`/cart/${id}`, {
    method: "DELETE",
  });
}

export function updateOrderStatus(orderId, status) {
  return apiRequest(`/orders/${orderId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export function getNotifications() {
  return apiRequest("/notifications", { method: "GET" });
}

export function getNotificationSummary() {
  return apiRequest("/notifications/summary", { method: "GET" });
}

export function markNotificationRead(notificationId) {
  return apiRequest(`/notifications/${notificationId}/read`, {
    method: "PUT",
  });
}

export const addCartItem = addToCart;
export const getCartItems = getCart;
