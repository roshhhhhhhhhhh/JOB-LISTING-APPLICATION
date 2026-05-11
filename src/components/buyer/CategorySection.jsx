function CategorySection({ categories, activeCategory, onSelect }) {
  return (
    <section className="buyer-categories" aria-label="Product categories">
      <div className="buyer-categories__header">
        <div>
          <p className="buyer-section-label">Categories</p>
          <h2>Browse industrial sourcing lanes</h2>
        </div>
      </div>

      <div className="buyer-categories__rail">
        <button
          type="button"
          className={`buyer-category-chip ${activeCategory === "ALL" ? "buyer-category-chip--active" : ""}`}
          onClick={() => onSelect("ALL")}
        >
          All Products
        </button>
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={`buyer-category-chip ${
              activeCategory === category ? "buyer-category-chip--active" : ""
            }`}
            onClick={() => onSelect(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}

export default CategorySection;
