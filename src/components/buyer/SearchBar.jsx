import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getNotifications,
  getNotificationSummary,
  markNotificationRead,
} from "../../api.js";
import NotificationBell from "./NotificationBell.jsx";

function getInitials(name) {
  return String(name || "Buyer")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function SearchBar({ value, cartCount, userName, onChange, onCartClick }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadNotifications() {
      try {
        const [items, summary] = await Promise.all([
          getNotifications(),
          getNotificationSummary(),
        ]);

        if (!isMounted) {
          return;
        }

        setNotifications(Array.isArray(items) ? items.slice(0, 6) : []);
        setUnreadCount(Number(summary?.unreadCount || 0));
      } catch {
        if (isMounted) {
          setNotifications([]);
          setUnreadCount(0);
        }
      }
    }

    loadNotifications();
    window.addEventListener("buyer-cart-updated", loadNotifications);

    return () => {
      isMounted = false;
      window.removeEventListener("buyer-cart-updated", loadNotifications);
    };
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );
      setUnreadCount((current) => Math.max(0, current - 1));
    } catch {}
  };

  return (
    <header className="buyer-topbar">
      <div className="buyer-topbar__row">
        <Link className="buyer-topbar__brand" to="/dashboard/buyer">
          <span className="buyer-topbar__brand-mark">XO</span>
          <span className="buyer-topbar__brand-copy">
            <strong>XO Marketplace</strong>
            <small>B2B sourcing</small>
          </span>
        </Link>

        <label className="buyer-topbar__search">
          <span className="buyer-topbar__search-icon" aria-hidden="true">
            Search
          </span>
          <input
            type="search"
            value={value}
            placeholder="Search products, suppliers, or categories"
            onChange={(event) => onChange(event.target.value)}
          />
        </label>

        <div className="buyer-topbar__actions">
          <details className="buyer-notification-menu">
            <summary className="buyer-notification-menu__trigger">
              <NotificationBell count={unreadCount} label="Alerts" element="span" />
            </summary>
            <div className="buyer-notification-menu__panel">
              <strong>Notifications</strong>
              {notifications.length > 0 ? (
                <div className="buyer-notification-menu__list">
                  {notifications.map((notification) => (
                    <button
                      key={notification.id}
                      type="button"
                      className={`buyer-notification-menu__item ${
                        notification.isRead ? "buyer-notification-menu__item--read" : ""
                      }`}
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      <span>{notification.title}</span>
                      <small>{notification.message}</small>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="buyer-notification-menu__empty">No notifications yet.</p>
              )}
            </div>
          </details>

          <NotificationBell count={cartCount} label="Cart" onClick={onCartClick} />

          <details className="buyer-profile-menu">
            <summary className="buyer-profile-menu__trigger">
              <span className="buyer-profile-menu__avatar">{getInitials(userName)}</span>
            </summary>

            <div className="buyer-profile-menu__panel">
              <strong>{userName || "Buyer account"}</strong>
              <p>Buyer workspace with protected marketplace access.</p>
              <span className="buyer-results-chip">BUYER</span>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export default SearchBar;
