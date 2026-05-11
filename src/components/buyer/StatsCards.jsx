function StatsCards({ stats }) {
  return (
    <section className="buyer-stats-grid" aria-label="Buyer dashboard metrics">
      {stats.map((stat) => (
        <article className="buyer-stat-card" key={stat.label}>
          <div className="buyer-stat-card__icon" aria-hidden="true">
            {stat.icon}
          </div>
          <div className="buyer-stat-card__body">
            <p className="buyer-stat-card__label">{stat.label}</p>
            <strong className="buyer-stat-card__value">{stat.value}</strong>
            <span className="buyer-stat-card__trend">{stat.helper}</span>
          </div>
        </article>
      ))}
    </section>
  );
}

export default StatsCards;
