function ProductCard({ product, onViewDetails, onOrder }) {
  const isOutOfStock = product.availableQuantity <= 0;
  const isLowStock = product.availableQuantity > 0 && product.availableQuantity <= 20;

  return (
    <article className="buyer-product-card">
      <div className="buyer-product-card__media">
        <img src={product.imageLabel} alt={product.name} />
        <span
          className={`buyer-stock-pill ${
            isOutOfStock ? "buyer-stock-pill--empty" : isLowStock ? "buyer-stock-pill--low" : ""
          }`}
        >
          {isOutOfStock
            ? "Out of stock"
            : isLowStock
              ? `${product.availableQuantity} units left`
              : `${product.availableQuantity} available`}
        </span>
      </div>

      <div className="buyer-product-card__body">
        <div className="buyer-product-card__header">
          <div className="buyer-product-card__title-group">
            <h3 className="buyer-product-card__title">{product.name}</h3>
            <p className="buyer-product-card__description">{product.shortDescription}</p>
          </div>
          <strong className="buyer-product-card__price">{product.currencyLabel}</strong>
        </div>

        <div className="buyer-product-card__chips">
          <span>{product.categoryLabel}</span>
          <span>{product.supplierLabel}</span>
        </div>

        <div className="buyer-product-card__content">
          <dl className="buyer-product-card__details">
            <div>
              <dt>Price</dt>
              <dd>{product.currencyLabel}</dd>
            </div>
            <div>
              <dt>Quantity</dt>
              <dd>{product.availableQuantity}</dd>
            </div>
          </dl>
        </div>

        <div className="buyer-product-card__footer">
          <button
            type="button"
            className="buyer-button buyer-button--ghost"
            onClick={() => onViewDetails(product)}
          >
            View Details
          </button>
          <button
            type="button"
            className="buyer-button buyer-button--primary"
            onClick={() => onOrder(product)}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? "Unavailable" : "Buy / Order"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
