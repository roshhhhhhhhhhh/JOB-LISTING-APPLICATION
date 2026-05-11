function BuyerHero({
  userName,
  subcopy,
  totalProducts,
  inStockCount,
  pendingOrdersCount,
  categoriesCount,
}) {
  const stats = [
    { label: "Catalog Items", value: totalProducts },
    { label: "Ready to Order", value: inStockCount },
    { label: "Pending Orders", value: pendingOrdersCount },
    { label: "Categories", value: categoriesCount },
  ];

  return (
    <section className="buyer-hero">
      <div className="buyer-hero__copy">
        <p className="buyer-section-label">Buyer Workspace</p>
        <h1>Procurement, softened into a calmer daily flow.</h1>
        <p className="buyer-hero__text">
          {subcopy ||
            "Compare inventory, review supplier options, and place purchase requests from one polished sourcing hub."}
        </p>

        <div className="buyer-hero__meta">
          <div className="buyer-hero__profile">
            <span className="buyer-hero__profile-label">Signed in as</span>
            <strong>{userName || "Buyer account"}</strong>
          </div>
          <div className="buyer-hero__pill">
            <span className="buyer-hero__pill-dot" />
            Live API sync enabled
          </div>
        </div>
      </div>

      <div className="buyer-hero__stats">
        {stats.map((stat) => (
          <article className="buyer-stat" key={stat.label}>
            <span className="buyer-stat__label">{stat.label}</span>
            <strong className="buyer-stat__value">{stat.value}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}

export default BuyerHero;
