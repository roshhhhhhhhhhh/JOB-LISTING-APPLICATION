export function sumCartQuantity(items) {
  return (Array.isArray(items) ? items : []).reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
}

export function notifyCartUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("buyer-cart-updated"));
  }
}
