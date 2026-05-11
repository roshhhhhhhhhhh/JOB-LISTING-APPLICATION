function NotificationBell({ count, label = "Cart", onClick, element = "button" }) {
  const displayCount = count > 99 ? "99+" : count;
  const Component = element;

  return (
    <Component
      type={Component === "button" ? "button" : undefined}
      className="buyer-topbar__icon-button"
      aria-label={label}
      onClick={onClick}
    >
      <span className="buyer-topbar__icon" aria-hidden="true">
        {label}
      </span>
      {count > 0 ? <span className="buyer-topbar__badge">{displayCount}</span> : null}
    </Component>
  );
}

export default NotificationBell;
