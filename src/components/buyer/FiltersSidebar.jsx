function FiltersSidebar({ filters, suppliers, lowStockCount, onChange, onClear }) {
  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    onChange({
      ...filters,
      [name]: value,
    });
  };

  return (
    <section className="buyer-filter-panel">
      <div className="buyer-filter-panel__header">
        <p className="buyer-section-label">Filters</p>
        <h2>Refine products</h2>
      </div>

      <div className="buyer-filter-groups">
        <div className="buyer-filter buyer-filter--split">
          <label>
            Min Price
            <input
              type="number"
              min="0"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleFieldChange}
              placeholder="0"
            />
          </label>
          <label>
            Max Price
            <input
              type="number"
              min="0"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleFieldChange}
              placeholder="50000"
            />
          </label>
        </div>

        <label className="buyer-filter">
          Minimum Quantity
          <input
            type="number"
            min="0"
            name="minQuantity"
            value={filters.minQuantity}
            onChange={handleFieldChange}
            placeholder="50"
          />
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
      </div>

      <div className="buyer-filter-panel__note">
        <span className="buyer-sidebar-highlight__label">Low stock listings</span>
        <strong>{lowStockCount}</strong>
        <p>Products that may need fast replenishment planning.</p>
      </div>

      <button
        type="button"
        className="buyer-button buyer-button--ghost buyer-button--full"
        onClick={onClear}
      >
        Reset Filters
      </button>
    </section>
  );
}

export default FiltersSidebar;
