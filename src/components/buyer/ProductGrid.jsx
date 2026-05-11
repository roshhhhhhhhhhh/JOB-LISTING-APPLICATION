import EmptyState from "./EmptyState.jsx";
import ProductCard from "./ProductCard.jsx";

function ProductGrid({ products, totalProducts, onViewDetails, onOrder, onClearFilters }) {
  return (
    <section className="buyer-catalog">
      <div className="buyer-catalog__header">
        <div>
          <p className="buyer-section-label">Marketplace</p>
          <h2>Industrial product listings</h2>
        </div>
        <p className="buyer-panel__copy">
          Showing {products.length} of {totalProducts} products.
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products match these filters"
          message="Try broadening the supplier, price range, or quantity filters to reopen the catalog."
          actionLabel="Clear Filters"
          onAction={onClearFilters}
        />
      ) : (
        <div className="buyer-product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={onViewDetails}
              onOrder={onOrder}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ProductGrid;
