import { useEffect } from "react";

function ProductDetailsModal({ open, product, onClose, onOrder }) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, open]);

  if (!open || !product) {
    return null;
  }

  return (
    <div className="buyer-modal__backdrop" role="presentation" onClick={onClose}>
      <div
        className="buyer-modal buyer-modal--details"
        role="dialog"
        aria-modal="true"
        aria-labelledby="buyer-product-details-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="buyer-modal__header">
          <div>
            <p className="buyer-section-label">Product Overview</p>
            <h2 id="buyer-product-details-title">{product.name}</h2>
          </div>
          <button
            type="button"
            className="buyer-modal__close"
            onClick={onClose}
            aria-label="Close product details"
          >
            X
          </button>
        </div>

        <div className="buyer-modal__details-layout">
          <div className="buyer-modal__image-frame">
            <img src={product.imageLabel} alt={product.name} />
          </div>

          <div className="buyer-modal__details-copy">
            <p>{product.shortDescription}</p>

            <dl className="buyer-modal__facts">
              <div>
                <dt>Supplier</dt>
                <dd>{product.supplierLabel}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{product.categoryLabel}</dd>
              </div>
              <div>
                <dt>Unit price</dt>
                <dd>{product.currencyLabel}</dd>
              </div>
              <div>
                <dt>Available quantity</dt>
                <dd>{product.availableQuantity}</dd>
              </div>
            </dl>

            <div className="buyer-order-form__actions">
              <button type="button" className="buyer-button buyer-button--ghost" onClick={onClose}>
                Close
              </button>
              <button
                type="button"
                className="buyer-button buyer-button--primary"
                onClick={() => onOrder(product)}
                disabled={product.availableQuantity <= 0}
              >
                {product.availableQuantity <= 0 ? "Unavailable" : "Order This Product"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsModal;
