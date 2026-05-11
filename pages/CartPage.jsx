import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  checkoutCart,
  deleteCartItem,
  getBuyerDashboard,
  getCart,
  getProducts,
  updateCartItem,
} from "../api.js";
import DashboardError from "../components/buyer/DashboardError.jsx";
import DashboardLoader from "../components/buyer/DashboardLoader.jsx";
import SearchBar from "../components/buyer/SearchBar.jsx";
import { getDashboardPath, getRole } from "../utils/auth.js";
import { notifyCartUpdated, sumCartQuantity } from "../utils/cart.js";
import { normalizeProducts } from "../utils/buyerMarketplace.js";
import "../styles/buyer-dashboard.css";

function CartPage() {
  const role = getRole();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [dashboardWarning, setDashboardWarning] = useState("");
  const [cartError, setCartError] = useState("");
  const [cartSuccess, setCartSuccess] = useState("");
  const [processing, setProcessing] = useState(false);
  const [activeItemId, setActiveItemId] = useState(null);

  const refreshCartItems = useCallback(async () => {
    const items = await getCart(0);
    const normalizedItems = Array.isArray(items) ? items : [];
    setCartItems(normalizedItems);
    notifyCartUpdated();
    return normalizedItems;
  }, []);

  useEffect(() => {
    document.title = "Cart | Supply Chain";
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadCartPage() {
      setLoading(true);
      setPageError("");
      setDashboardWarning("");

      const results = await Promise.allSettled([getBuyerDashboard(), getProducts(), getCart(0)]);

      if (!isMounted) {
        return;
      }

      const [dashboardResult, productsResult, cartResult] = results;

      if (dashboardResult.status === "fulfilled") {
        setDashboardData(dashboardResult.value);
      } else {
        setDashboardData({
          user: "Buyer",
          role: "BUYER",
          message: "Buyer dashboard is temporarily unavailable.",
        });
        setDashboardWarning(
          dashboardResult.reason?.message || "Buyer details are temporarily unavailable.",
        );
      }

      if (productsResult.status === "fulfilled") {
        setProducts(normalizeProducts(productsResult.value));
      } else {
        setPageError((current) => current || productsResult.reason?.message || "Unable to load products.");
      }

      if (cartResult.status === "fulfilled") {
        setCartItems(Array.isArray(cartResult.value) ? cartResult.value : []);
      } else {
        setPageError((current) => current || cartResult.reason?.message || "Unable to load cart items.");
      }

      setLoading(false);
    }

    loadCartPage();

    return () => {
      isMounted = false;
    };
  }, []);

  const cartCount = useMemo(() => sumCartQuantity(cartItems), [cartItems]);

  const cartProducts = useMemo(
    () =>
      cartItems.map((item) => {
        const product = products.find((entry) => Number(entry.id) === Number(item.productId));
        const unitPrice = Number(product?.displayPrice || product?.price || 0);

        return {
          ...item,
          productName: product?.name || `Product #${item.productId}`,
          supplierLabel: product?.supplierLabel || "Supplier",
          supplierId: product?.supplierId ?? null,
          imageLabel: product?.imageLabel || "",
          availableQuantity: Number(product?.availableQuantity || item.quantity || 1),
          unitPrice,
          lineTotal: unitPrice * Number(item.quantity || 0),
        };
      }),
    [cartItems, products],
  );

  const grandTotal = useMemo(
    () => cartProducts.reduce((total, item) => total + item.lineTotal, 0),
    [cartProducts],
  );

  const uniqueItemCount = useMemo(() => cartProducts.length, [cartProducts]);

  const handleQuantityChange = async (item, nextQuantity) => {
    const quantity = Number(nextQuantity);
    if (!quantity && quantity !== 0) {
      return;
    }

    setCartError("");
    setCartSuccess("");
    setActiveItemId(item.id);

    try {
      if (quantity <= 0) {
        await deleteCartItem(item.id);
        setCartSuccess("Item removed from cart.");
      } else {
        await updateCartItem(item.id, { quantity });
        setCartSuccess("Quantity updated.");
      }

      await refreshCartItems();
    } catch (requestError) {
      setCartError(requestError.message || "Unable to update cart item.");
    } finally {
      setActiveItemId(null);
    }
  };

  const handleIncrement = async (item) => {
    const maxQuantity = Math.max(1, Number(item.availableQuantity || 1));
    if (Number(item.quantity) >= maxQuantity) {
      setCartError("Requested quantity exceeds available stock.");
      setCartSuccess("");
      return;
    }

    await handleQuantityChange(item, Number(item.quantity) + 1);
  };

  const handleDecrement = async (item) => {
    await handleQuantityChange(item, Number(item.quantity) - 1);
  };

  const handleRemoveItem = async (id) => {
    setCartError("");
    setCartSuccess("");
    setActiveItemId(id);

    try {
      await deleteCartItem(id);
      await refreshCartItems();
      setCartSuccess("Item removed from cart.");
    } catch (requestError) {
      setCartError(requestError.message || "Unable to remove cart item.");
    } finally {
      setActiveItemId(null);
    }
  };

  const handleCheckout = async () => {
    if (cartProducts.length === 0) {
      return;
    }

    setProcessing(true);
    setCartError("");
    setCartSuccess("");

    try {
      const cartItems = cartProducts.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
      }));

      console.log("Cart Items:", cartItems);
      const buyerId = Number(cartProducts[0]?.buyerId ?? 0);
      const response = await checkoutCart({
        buyerId,
        items: cartItems,
      });
      console.log("Checkout response:", response);

      await refreshCartItems();
      setCartSuccess("Order placed successfully.");
      navigate("/dashboard/buyer/orders");
    } catch (err) {
      console.error("Checkout Error:", err);
      try {
        await refreshCartItems();
      } catch {}
      setCartError(err.message || "Unable to complete checkout right now.");
    } finally {
      setProcessing(false);
    }
  };

  const handleProceedToBuy = async () => {
    await handleCheckout();
  };

  if (role === "SUPPLIER") {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  if (role && role !== "BUYER") {
    return (
      <DashboardError
        title="Access Denied"
        message="This cart page is available only to buyer accounts."
      />
    );
  }

  if (loading) {
    return <DashboardLoader />;
  }

  if (pageError) {
    return <DashboardError message={pageError} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="buyer-dashboard">
      <div className="buyer-dashboard__shell buyer-dashboard__shell--details">
        <div className="buyer-dashboard__content">
          <SearchBar
            value=""
            cartCount={cartCount}
            userName={dashboardData?.user}
            onChange={() => {}}
            onCartClick={() => navigate("/dashboard/buyer/cart")}
          />

          <div className="buyer-orders-page">
            <div className="buyer-orders-page__header">
              <button
                type="button"
                className="buyer-link-button"
                onClick={() => navigate("/dashboard/buyer")}
              >
                Back to marketplace
              </button>
              <div>
                <p className="buyer-section-label">Buyer cart</p>
                <h1>Shopping Cart</h1>
              </div>
            </div>

            {cartSuccess ? (
              <div className="buyer-alert buyer-alert--success" role="status">
                {cartSuccess}
              </div>
            ) : null}

            {cartError ? <p className="buyer-inline-error">{cartError}</p> : null}
            {dashboardWarning ? <p className="buyer-inline-error">{dashboardWarning}</p> : null}

            {cartProducts.length === 0 ? (
              <section className="buyer-catalog">
                <p className="buyer-section-label">Cart is empty</p>
                <h2>Add products to your cart to continue.</h2>
              </section>
            ) : (
              <div className="buyer-cart-layout">
                <div className="buyer-orders-grid">
                  {cartProducts.map((item) => (
                    <article className="buyer-cart-card" key={item.id}>
                      <div className="buyer-cart-card__media">
                        <img src={item.imageLabel} alt={item.productName} />
                      </div>

                      <div className="buyer-cart-card__content">
                        <div className="buyer-cart-card__header">
                          <div>
                            <p className="buyer-section-label">Cart item</p>
                            <h2>{item.productName}</h2>
                            <p className="buyer-cart-card__supplier">{item.supplierLabel}</p>
                          </div>
                          <strong className="buyer-cart-card__line-total">
                            Rs. {item.lineTotal.toFixed(2)}
                          </strong>
                        </div>

                        <div className="buyer-cart-card__meta">
                          <div>
                            <span>Unit price</span>
                            <strong>Rs. {item.unitPrice.toFixed(2)}</strong>
                          </div>
                          <div>
                            <span>Available</span>
                            <strong>{item.availableQuantity}</strong>
                          </div>
                          <div>
                            <span>Product ID</span>
                            <strong>{item.productId}</strong>
                          </div>
                        </div>

                        <div className="buyer-cart-card__footer">
                          <div className="buyer-cart-stepper">
                            <span className="buyer-cart-stepper__label">Quantity</span>
                            <div className="buyer-cart-stepper__controls">
                              <button
                                type="button"
                                onClick={() => handleDecrement(item)}
                                disabled={processing || activeItemId === item.id}
                              >
                                -
                              </button>
                              <strong>{item.quantity}</strong>
                              <button
                                type="button"
                                onClick={() => handleIncrement(item)}
                                disabled={
                                  processing ||
                                  activeItemId === item.id ||
                                  Number(item.quantity) >= Math.max(1, item.availableQuantity)
                                }
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="buyer-cart-card__actions">
                            <button
                              type="button"
                              className="buyer-button buyer-button--ghost"
                              onClick={() => navigate(`/dashboard/buyer/products/${item.productId}`)}
                              disabled={processing || activeItemId === item.id}
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              className="buyer-button buyer-button--ghost"
                              onClick={() => handleRemoveItem(item.id)}
                              disabled={processing || activeItemId === item.id}
                            >
                              {activeItemId === item.id ? "Updating..." : "Remove"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <aside className="buyer-cart-summary-card">
                  <p className="buyer-section-label">Order summary</p>
                  <h2>Subtotal ({cartCount} items)</h2>
                  <div className="buyer-cart-summary-list">
                    <div>
                      <span>Unique products</span>
                      <strong>{uniqueItemCount}</strong>
                    </div>
                    <div>
                      <span>Total units</span>
                      <strong>{cartCount}</strong>
                    </div>
                    <div>
                      <span>Total price</span>
                      <strong>Rs. {grandTotal.toFixed(2)}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="buyer-button buyer-button--primary buyer-button--full"
                    onClick={handleProceedToBuy}
                    disabled={processing || activeItemId !== null}
                  >
                    {processing ? "Processing..." : "Proceed to Buy"}
                  </button>
                  <p className="buyer-cart-summary-card__hint">
                    Duplicate adds are merged into one cart line and quantity changes save instantly.
                  </p>
                </aside>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
