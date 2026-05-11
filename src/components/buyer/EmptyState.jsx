function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="buyer-empty-state">
      <div className="buyer-empty-state__icon" aria-hidden="true">
        Grid
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {actionLabel && onAction ? (
        <button type="button" className="buyer-button buyer-button--ghost" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export default EmptyState;
