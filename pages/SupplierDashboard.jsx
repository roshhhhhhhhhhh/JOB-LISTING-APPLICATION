import { useEffect, useMemo, useState } from "react";
import {
  getNotifications,
  getSupplierDashboard,
  getSupplierOrders,
  markNotificationRead,
  updateOrderStatus,
} from "../api.js";
import ProductManager from "../components/ProductManager.jsx";
import DashboardError from "../components/buyer/DashboardError.jsx";
import DashboardLoader from "../components/buyer/DashboardLoader.jsx";
import { getAuthUser } from "../utils/auth.js";

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "REJECTED", "SHIPPED", "DELIVERED"];

function SupplierDashboard() {
  const authUser = getAuthUser();
  const [dashboardData, setDashboardData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeOrderId, setActiveOrderId] = useState(null);

  useEffect(() => {
    document.title = "Supplier Dashboard | Supply Chain";

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");
        const [dashboard, supplierOrders, supplierNotifications] = await Promise.all([
          getSupplierDashboard(),
          getSupplierOrders(authUser.userId || 0),
          getNotifications(),
        ]);
        setDashboardData(dashboard);
        setOrders(Array.isArray(supplierOrders) ? supplierOrders : []);
        setNotifications(Array.isArray(supplierNotifications) ? supplierNotifications : []);
      } catch (requestError) {
        setError(requestError.message || "Unable to load supplier dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [authUser.userId]);

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !notification.isRead),
    [notifications],
  );

  const handleStatusChange = async (orderId, status) => {
    try {
      setActiveOrderId(orderId);
      setError("");
      setStatusMessage("");
      const updatedOrder = await updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? updatedOrder : order)),
      );
      setStatusMessage(`Order #${orderId} updated to ${status}.`);
    } catch (requestError) {
      setError(requestError.message || "Unable to update order status.");
    } finally {
      setActiveOrderId(null);
    }
  };

  const handleNotificationRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );
    } catch {}
  };

  if (loading) {
    return <DashboardLoader />;
  }

  if (error && !dashboardData) {
    return (
      <DashboardError
        title="We couldn't load the supplier dashboard"
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <p className="dashboard-kicker">Supplier Workspace</p>
        <h1>{dashboardData?.companyName || "Supplier Dashboard"}</h1>
        <p className="dashboard-subcopy">{dashboardData?.message}</p>
        {statusMessage ? <p className="success-copy">{statusMessage}</p> : null}
        {error ? <p className="auth-error">{error}</p> : null}
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="section-label">Operations overview</p>
            <h2>Supplier summary</h2>
          </div>
          <p className="panel-copy">
            Manage catalog, incoming orders, and buyer updates from the existing supplier workspace.
          </p>
        </div>
        <div className="product-grid">
          <article className="product-card">
            <h3>{dashboardData?.stats?.products ?? 0}</h3>
            <p>Products in your live catalog.</p>
          </article>
          <article className="product-card">
            <h3>{dashboardData?.stats?.orders ?? 0}</h3>
            <p>Total orders assigned to this supplier account.</p>
          </article>
          <article className="product-card">
            <h3>{dashboardData?.stats?.pendingOrders ?? 0}</h3>
            <p>Orders waiting for supplier action.</p>
          </article>
          <article className="product-card">
            <h3>{unreadNotifications.length}</h3>
            <p>Unread in-app notifications.</p>
          </article>
        </div>
      </section>

      <ProductManager canManage />

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="section-label">Incoming orders</p>
            <h2>Supplier order queue</h2>
          </div>
        </div>

        <div className="product-grid">
          {orders.length === 0 ? (
            <p>No supplier orders yet.</p>
          ) : (
            orders.map((order) => (
              <article className="product-card" key={order.id}>
                <div>
                  <h3>{order.productName || `Order #${order.id}`}</h3>
                  <p>
                    Buyer: {order.buyerName || order.buyerId} | Qty {order.quantity} | Total Rs.{" "}
                    {Number(order.totalPrice || 0).toFixed(2)}
                  </p>
                </div>
                <div className="product-meta">
                  <span>Status: {order.status}</span>
                  <span>Delivery: {order.deliveryAddress || "To be confirmed"}</span>
                  <span>Tracking: {order.trackingNumber || "Generated on shipment"}</span>
                </div>
                <div className="inline-actions">
                  {ORDER_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={status === order.status ? "secondary-link" : ""}
                      onClick={() => handleStatusChange(order.id, status)}
                      disabled={activeOrderId === order.id || status === order.status}
                    >
                      {activeOrderId === order.id && status === order.status ? "Updating..." : status}
                    </button>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="section-label">Notifications</p>
            <h2>Supplier alerts</h2>
          </div>
        </div>

        <div className="product-grid">
          {notifications.length === 0 ? (
            <p>No notifications yet.</p>
          ) : (
            notifications.map((notification) => (
              <article className="product-card" key={notification.id}>
                <div>
                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>
                </div>
                <div className="inline-actions">
                  <span>{notification.type}</span>
                  <span>
                    {notification.createdAt
                      ? new Date(notification.createdAt).toLocaleString()
                      : "Just now"}
                  </span>
                  {!notification.isRead ? (
                    <button type="button" onClick={() => handleNotificationRead(notification.id)}>
                      Mark as read
                    </button>
                  ) : (
                    <span>Read</span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default SupplierDashboard;
