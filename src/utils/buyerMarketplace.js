const CART_KEY = "buyerMarketplaceCart";

function safeWindow() {
  return typeof window !== "undefined" ? window : null;
}

export function normalizeCategory(product) {
  return (
    product.category ||
    product.categoryName ||
    product.segment ||
    product.type ||
    "General Supplies"
  );
}

export function normalizeSupplier(product) {
  return (
    product.supplierName ||
    product.supplier?.name ||
    product.vendorName ||
    product.brand ||
    "Verified Supplier"
  );
}

export function normalizeImage(product) {
  const placeholderLabel = String(product.name || "Product")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="520" viewBox="0 0 720 520" fill="none"><rect width="720" height="520" rx="40" fill="#F4F6FF"/><rect x="58" y="78" width="604" height="318" rx="28" fill="#E6EDFF"/><circle cx="220" cy="192" r="62" fill="#C8D8FF"/><path d="M118 354L252 232L362 320L460 214L602 354H118Z" fill="#9CB8FF"/><text x="50%" y="88%" text-anchor="middle" fill="#4564A8" font-size="32" font-family="Arial, sans-serif" font-weight="700">${placeholderLabel}</text></svg>`;

  return (
    product.imageUrl ||
    product.image ||
    product.thumbnailUrl ||
    product.thumbnail ||
    `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
  );
}

export function normalizeProducts(products) {
  return (Array.isArray(products) ? products : []).map((product) => {
    const availableQuantity = Number(product.quantity ?? product.availableQuantity ?? 0);
    const price = Number(product.price ?? 0);

    return {
      ...product,
      categoryLabel: normalizeCategory(product),
      supplierLabel: normalizeSupplier(product),
      imageLabel: normalizeImage(product),
      availableQuantity,
      displayPrice: price,
      currencyLabel: `Rs. ${price.toFixed(2)}`,
      shortDescription:
        product.description || "Reliable supply with live availability pulled from your catalog.",
    };
  });
}

export function extractOrders(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.orders)) {
    return payload.orders;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return [];
}

export function normalizeOrders(payload, products) {
  const productLookup = new Map(products.map((product) => [Number(product.id), product]));

  return extractOrders(payload).map((order, index) => {
    const matchedProduct = productLookup.get(Number(order.productId));
    const status = String(order.status || order.orderStatus || "PENDING").toUpperCase();

    return {
      id: order.id || `${order.productId || "order"}-${index}`,
      productId: Number(order.productId || matchedProduct?.id || 0),
      status,
      quantity: Number(order.quantity || 0),
      totalPrice: Number(order.totalPrice || 0),
      createdAt: order.createdAt || "",
      deliveryAddress: order.deliveryAddress || "Delivery address shared during checkout.",
      supplierLabel: matchedProduct?.supplierLabel || order.supplierName || "Supplier",
      productName: matchedProduct?.name || order.productName || `Product #${order.productId || index + 1}`,
    };
  });
}

export function matchesAvailability(product, availability) {
  if (availability === "ALL") {
    return true;
  }

  if (availability === "IN_STOCK") {
    return product.availableQuantity > 20;
  }

  if (availability === "LOW_STOCK") {
    return product.availableQuantity > 0 && product.availableQuantity <= 20;
  }

  return product.availableQuantity <= 0;
}

export function readCartItems() {
  const browserWindow = safeWindow();

  if (!browserWindow) {
    return [];
  }

  try {
    return JSON.parse(browserWindow.localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export function getCartCount() {
  return readCartItems().reduce((total, item) => total + Number(item.quantity || 0), 0);
}

export function addToCart(product, quantity) {
  const browserWindow = safeWindow();

  if (!browserWindow || !product) {
    return;
  }

  const nextQuantity = Math.max(1, Number(quantity || 1));
  const currentItems = readCartItems();
  const existingItem = currentItems.find((item) => Number(item.id) === Number(product.id));

  const updatedItems = existingItem
    ? currentItems.map((item) =>
        Number(item.id) === Number(product.id)
          ? { ...item, quantity: Number(item.quantity) + nextQuantity }
          : item,
      )
    : [
        ...currentItems,
        {
          id: Number(product.id),
          name: product.name,
          supplierLabel: product.supplierLabel,
          quantity: nextQuantity,
          currencyLabel: product.currencyLabel,
          imageLabel: product.imageLabel,
        },
      ];

  browserWindow.localStorage.setItem(CART_KEY, JSON.stringify(updatedItems));
  browserWindow.dispatchEvent(new CustomEvent("buyer-cart-updated"));
}
