function DashboardLoader() {
  return (
    <div className="buyer-feedback-shell">
      <div className="buyer-loader-screen">
        <aside className="buyer-loader-card buyer-loader-card--sidebar">
          <span className="buyer-loader-line buyer-loader-line--brand" />
          <span className="buyer-loader-line" />
          <span className="buyer-loader-line" />
          <span className="buyer-loader-line" />
        </aside>

        <section className="buyer-loader-main">
          <div className="buyer-loader-card buyer-loader-card--topbar">
            <span className="buyer-loader-line buyer-loader-line--search" />
            <div className="buyer-loader-actions">
              <span className="buyer-loader-circle" />
              <span className="buyer-loader-circle" />
            </div>
          </div>

          <div className="buyer-loader-stats">
            <div className="buyer-loader-card" />
            <div className="buyer-loader-card" />
            <div className="buyer-loader-card" />
          </div>

          <div className="buyer-loader-grid">
            <div className="buyer-loader-card buyer-loader-card--product" />
            <div className="buyer-loader-card buyer-loader-card--product" />
            <div className="buyer-loader-card buyer-loader-card--product" />
          </div>
        </section>
      </div>

      <div className="buyer-feedback-card buyer-feedback-card--floating">
        <div className="buyer-loader" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="buyer-feedback-card__eyebrow">Loading Workspace</p>
        <h1>Preparing your sourcing view</h1>
        <p>Fetching buyer context, product inventory, and order signals from the existing APIs.</p>
      </div>
    </div>
  );
}

export default DashboardLoader;
