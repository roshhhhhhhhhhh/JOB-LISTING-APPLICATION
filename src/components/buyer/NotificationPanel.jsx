function NotificationPanel({ pendingOrdersCount, orderItems, lowStockCount, ordersPayload }) {
  const recentOrders = orderItems.slice(0, 3);
  const completedOrdersCount = orderItems.filter((order) => order.status === "COMPLETED").length;

  return (
    <section className="buyer-panel buyer-panel--sidebar">
      <div className="buyer-panel__header">
        <div>
          <p className="buyer-section-label">Notifications</p>
          <h2>Order pulse</h2>
          <p className="buyer-panel__copy">Track purchase activity and supplier response signals.</p>
        </div>
        <span className="buyer-badge">{pendingOrdersCount}</span>
      </div>

      <div className="buyer-notification-stack">
        <article className="buyer-notification buyer-notification--attention">
          <div>
            <h3>Pending purchase requests</h3>
            <p>
              {pendingOrdersCount > 0
                ? "Supplier responses are still outstanding."
                : "Everything is currently caught up."}
            </p>
          </div>
          <strong>{pendingOrdersCount}</strong>
        </article>

        <article className="buyer-notification buyer-notification--warning">
          <div>
            <h3>Low stock opportunities</h3>
            <p>
              {lowStockCount > 0
                ? "These items may need fast reordering."
                : "No low stock products are visible right now."}
            </p>
          </div>
          <strong>{lowStockCount}</strong>
        </article>

        <article className="buyer-notification">
          <div>
            <h3>Completed orders</h3>
            <p>Closed purchase requests that have already cleared the workflow.</p>
          </div>
          <strong>{completedOrdersCount}</strong>
        </article>
      </div>

      <div className="buyer-notice">
        <h3>Recent order activity</h3>
        {recentOrders.length > 0 ? (
          <div className="buyer-order-list">
            {recentOrders.map((order) => (
              <article className="buyer-order-item" key={order.id}>
                <div>
                  <strong>{order.productName}</strong>
                  <p>
                    {order.supplierLabel} | Qty {order.quantity}
                  </p>
                </div>
                <span className={`buyer-order-status buyer-order-status--${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <p className="buyer-notice__copy">
            {ordersPayload?.message ||
              "The orders endpoint is connected, but it does not yet return a detailed order list."}
          </p>
        )}
      </div>
    </section>
  );
}

export default NotificationPanel;
