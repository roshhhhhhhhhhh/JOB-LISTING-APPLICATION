import { useEffect, useState } from "react";

function OrderModal({ open, product, submitting, error, initialQuantity = 1, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    quantity: 1,
  });

  useEffect(() => {
    if (!open || !product) {
      return;
    }

    setFormData({
      quantity: Math.max(1, Number(initialQuantity || 1)),
    });
  }, [initialQuantity, open, product?.id]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, open, submitting]);

  if (!open || !product) {
    return null;
  }

  const maxQuantity = Math.max(1, Number(product.availableQuantity || 1));
  const orderTotal = Number(product.displayPrice || 0) * Number(formData.quantity || 0);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: Number(value),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="buyer-modal__backdrop" role="presentation" onClick={!submitting ? onClose : undefined}>
      <div
        className="buyer-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="buyer-order-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="buyer-modal__header">
          <div>
            <p className="buyer-section-label">Checkout</p>
            <h2 id="buyer-order-title">Buy {product.name}</h2>
          </div>
          <button
            type="button"
            className="buyer-modal__close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close order modal"
          >
            X
          </button>
        </div>

        <div className="buyer-modal__product">
          <img src={product.imageLabel} alt={product.name} />
          <div>
            <p>{product.shortDescription}</p>
            <div className="buyer-modal__summary">
              <span>Supplier: {product.supplierLabel}</span>
              <span>Category: {product.categoryLabel}</span>
              <span>Unit price: {product.currencyLabel}</span>
              <span>Available quantity: {product.availableQuantity}</span>
            </div>
          </div>
        </div>

        <form className="buyer-order-form" onSubmit={handleSubmit}>
          <label>
            Quantity
            <input
              type="number"
              name="quantity"
              min="1"
              max={maxQuantity}
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </label>

          <div className="buyer-order-form__total">
            <span>Total price</span>
            <strong>Rs. {orderTotal.toFixed(2)}</strong>
          </div>

          {error ? <p className="buyer-inline-error">{error}</p> : null}

          <div className="buyer-order-form__actions">
            <button
              type="button"
              className="buyer-button buyer-button--ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="buyer-button buyer-button--primary"
              disabled={submitting || product.availableQuantity <= 0}
            >
              {submitting ? "Submitting..." : "Buy Now"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default OrderModal;
