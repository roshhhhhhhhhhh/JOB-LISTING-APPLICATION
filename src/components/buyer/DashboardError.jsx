function DashboardError({
  title = "We couldn't load the buyer dashboard",
  message = "Please try again in a moment.",
  onRetry,
}) {
  return (
    <div className="buyer-feedback-shell">
      <div className="buyer-feedback-card">
        <div className="buyer-empty-state__icon" aria-hidden="true">
          Alert
        </div>
        <p className="buyer-feedback-card__eyebrow">Dashboard Status</p>
        <h1>{title}</h1>
        <p>{message}</p>
        {onRetry ? (
          <button type="button" className="buyer-button buyer-button--primary" onClick={onRetry}>
            Retry
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default DashboardError;
