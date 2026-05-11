import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getBuyerDashboard, getBuyerOrders, getCart, getProducts } from "../api.js";
import DashboardError from "../components/buyer/DashboardError.jsx";
import DashboardLoader from "../components/buyer/DashboardLoader.jsx";
import SearchBar from "../components/buyer/SearchBar.jsx";
import { getDashboardPath, getRole } from "../utils/auth.js";
import { sumCartQuantity } from "../utils/cart.js";
import { normalizeOrders, normalizeProducts } from "../utils/buyerMarketplace.js";
import "../styles/buyer-dashboard.css";

function MyOrders() {
  const role = getRole();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [dashboardWarning, setDashboardWarning] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    document.title = "My Orders | Supply Chain";
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      setLoading(true);
      setPageError("");
      setDashboardWarning("");

      const results = await Promise.allSettled([
        getBuyerDashboard(),
        getBuyerOrders(0),
        getCart(0),
        getProducts(),
      ]);

      if (!isMounted) {
        return;
      }

      const [dashboardResult, ordersResult, cartResult, productsResult] = results;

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

      if (cartResult.status === "fulfilled") {
        setCartCount(sumCartQuantity(cartResult.value));
      }

      const normalizedProducts =
        productsResult.status === "fulfilled" ? normalizeProducts(productsResult.value) : [];

      if (ordersResult.status === "fulfilled") {
        setOrders(normalizeOrders(ordersResult.value, normalizedProducts));
      } else {
        setPageError(ordersResult.reason?.message || "Unable to load your orders.");
      }

      setLoading(false);
    }

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleCartUpdate = () => {
      getCart(0)
        .then((items) => setCartCount(sumCartQuantity(items)))
        .catch(() => {});
    };

    window.addEventListener("buyer-cart-updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);

    return () => {
      window.removeEventListener("buyer-cart-updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
    };
  }, []);

  const sortedOrders = useMemo(
    () =>
      [...orders].sort((left, right) => {
        const leftDate = left.createdAt ? new Date(left.createdAt).getTime() : 0;
        const rightDate = right.createdAt ? new Date(right.createdAt).getTime() : 0;
        return rightDate - leftDate;
      }),
    [orders],
  );

  if (role === "SUPPLIER") {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  if (role && role !== "BUYER") {
    return (
      <DashboardError
        title="Access Denied"
        message="This orders page is available only to buyer accounts."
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
                <p className="buyer-section-label">Buyer orders</p>
                <h1>My Orders</h1>
              </div>
            </div>

            {dashboardWarning ? <p className="buyer-inline-error">{dashboardWarning}</p> : null}

            {sortedOrders.length === 0 ? (
              <section className="buyer-catalog">
                <p className="buyer-section-label">No orders yet</p>
                <h2>Your placed orders will appear here.</h2>
              </section>
            ) : (
              <div className="buyer-orders-grid">
                {sortedOrders.map((order) => (
                  <article className="buyer-order-card" key={order.id}>
                    <p className="buyer-section-label">Order #{order.id}</p>
                    <div className="buyer-order-card__rows">
                      <div>
                        <span>Product</span>
                        <strong>{order.productName}</strong>
                      </div>
                      <div>
                        <span>Product ID</span>
                        <strong>{order.productId}</strong>
                      </div>
                      <div>
                        <span>Supplier</span>
                        <strong>{order.supplierLabel}</strong>
                      </div>
                      <div>
                        <span>Quantity</span>
                        <strong>{order.quantity}</strong>
                      </div>
                      <div>
                        <span>Total Price</span>
                        <strong>Rs. {Number(order.totalPrice || 0).toFixed(2)}</strong>
                      </div>
                      <div>
                        <span>Status</span>
                        <strong>{order.status}</strong>
                      </div>
                      <div>
                        <span>Date</span>
                        <strong>
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "Just now"}
                        </strong>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyOrders;
