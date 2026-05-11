function SearchFilters({ filters, categories, suppliers, resultsCount, onChange }) {
  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    onChange({
      ...filters,
      [name]: value,
    });
  };

  const clearFilters = () => {
    onChange({
      search: "",
      category: "ALL",
      supplier: "ALL",
      availability: "ALL",
    });
  };

  return (
    <section className="buyer-panel">
      <div className="buyer-panel__header">
        <div>
          <p className="buyer-section-label">Search & Filter</p>
          <h2>Find the right supplier mix</h2>
        </div>
        <span className="buyer-results-chip">{resultsCount} results</span>
      </div>

      <div className="buyer-filters">
        <label className="buyer-filter buyer-filter--search">
          Search products
          <input
            type="search"
            name="search"
            placeholder="Search by title, supplier, category"
            value={filters.search}
            onChange={handleFieldChange}
          />
        </label>

        <label className="buyer-filter">
          Category
          <select name="category" value={filters.category} onChange={handleFieldChange}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "ALL" ? "All categories" : category}
              </option>
            ))}
          </select>
        </label>

        <label className="buyer-filter">
          Supplier
          <select name="supplier" value={filters.supplier} onChange={handleFieldChange}>
            {suppliers.map((supplier) => (
              <option key={supplier} value={supplier}>
                {supplier === "ALL" ? "All suppliers" : supplier}
              </option>
            ))}
          </select>
        </label>

        <label className="buyer-filter">
          Availability
          <select name="availability" value={filters.availability} onChange={handleFieldChange}>
            <option value="ALL">All availability</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </select>
        </label>

        <button type="button" className="buyer-button buyer-button--ghost" onClick={clearFilters}>
          Clear filters
        </button>
      </div>
    </section>
  );
}

export default SearchFilters;
