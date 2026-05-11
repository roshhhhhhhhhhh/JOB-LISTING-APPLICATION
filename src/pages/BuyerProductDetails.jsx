import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { addToCart, getBuyerDashboard, getCart, getProducts, placeOrder } from "../api.js";
import DashboardError from "../components/buyer/DashboardError.jsx";
import DashboardLoader from "../components/buyer/DashboardLoader.jsx";
import OrderModal from "../components/buyer/OrderModal.jsx";
import SearchBar from "../components/buyer/SearchBar.jsx";
import { getDashboardPath, getRole } from "../utils/auth.js";
import { notifyCartUpdated, sumCartQuantity } from "../utils/cart.js";
import { normalizeProducts } from "../utils/buyerMarketplace.js";
import "../styles/buyer-dashboard.css";

function BuyerProductDetails() {
  const role = getRole();
  const navigate = useNavigate();
  const { productId } = useParams();
  const [dashboardData, setDashboardData] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [dashboardWarning, setDashboardWarning] = useState("");
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isInCart, setIsInCart] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const syncCartState = useCallback(
    async (nextProductId = productId) => {
      try {
        const items = await getCart(0);
        const normalizedItems = Array.isArray(items) ? items : [];
        setCartCount(sumCartQuantity(normalizedItems));
        setIsInCart(
          normalizedItems.some((item) => String(item.productId) === String(nextProductId)),
        );
      } catch {
        setCartCount(0);
        setIsInCart(false);
      }
    },
    [productId],
  );

  useEffect(() => {
    document.title = "Product Details | Supply Chain";
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadProductDetails() {
      setLoading(true);
      setPageError("");
      setDashboardWarning("");

      const results = await Promise.allSettled([getBuyerDashboard(), getProducts(), getCart(0)]);

      if (!isMounted) {
        return;
      }

      const [dashboardResult, productsResult, cartResult] = results;

      if (dashboardResult.status === "fulfilled") {
        setDashboardData(dashboardResult.value);
      } else {
        setDashboardData({
          user: "Buyer",
          role: "BUYER",
          message: "Buyer dashboard is temporarily unavailable.",
        });
        setDashboardWarning(
          dashboardResult.reason?.message || "Buyer details are temporarily unavailable.",
        );
      }

      if (productsResult.status === "fulfilled") {
        setProducts(normalizeProducts(productsResult.value));
      } else {
        setPageError(productsResult.reason?.message || "Unable to load products.");
      }

      const normalizedItems =
        cartResult.status === "fulfilled" && Array.isArray(cartResult.value) ? cartResult.value : [];
      setCartCount(sumCartQuantity(normalizedItems));
      setIsInCart(
        normalizedItems.some((item) => String(item.productId) === String(productId)),
      );

      setLoading(false);
    }

    loadProductDetails();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  useEffect(() => {
    const handleCartUpdate = () => {
      syncCartState();
    };

    window.addEventListener("buyer-cart-updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);

    return () => {
      window.removeEventListener("buyer-cart-updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
    };
  }, [syncCartState]);

  const product = useMemo(
    () => products.find((item) => String(item.id) === String(productId)),
    [productId, products],
  );

  useEffect(() => {
    if (!product) {
      return;
    }

    const maxQuantity = Math.max(1, Number(product.availableQuantity || 1));
    setSelectedQuantity((current) => Math.min(Math.max(1, current), maxQuantity));
  }, [product]);

  const relatedProducts = useMemo(
    () =>
      products
        .filter(
          (item) =>
            String(item.id) !== String(productId) && item.categoryLabel === product?.categoryLabel,
        )
        .slice(0, 4),
    [product?.categoryLabel, productId, products],
  );

  const handleSelectedQuantityChange = (event) => {
    const maxQuantity = Math.max(1, Number(product?.availableQuantity || 1));
    const nextValue = Math.min(maxQuantity, Math.max(1, Number(event.target.value) || 1));
    setSelectedQuantity(nextValue);
  };

  const handleAddToCart = async () => {
    if (!product || isInCart || isAddingToCart) {
      return;
    }

    setIsAddingToCart(true);
    setCartMessage("");
    setOrderError("");

    try {
      await addToCart({
        productId: Number(product.id),
        buyerId: 0,
        quantity: Number(selectedQuantity),
      });
      setIsInCart(true);
      await syncCartState(product.id);
      notifyCartUpdated();
      setCartMessage("Added to Cart");
      setOrderSuccess("");
    } catch (requestError) {
      setOrderError(requestError.message || "Unable to add item to cart right now.");
      setCartMessage("");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handlePlaceOrder = async (orderValues) => {
    if (!product) {
      return;
    }

    setIsSubmittingOrder(true);
    setOrderError("");
    setOrderSuccess("");

    try {
      const response = await placeOrder({
        productId: Number(product.id),
        buyerId: 0,
        supplierId: Number(product.supplierId || 0) || null,
        quantity: Number(orderValues.quantity),
        totalPrice: Number(product.displayPrice || 0) * Number(orderValues.quantity),
      });

      setProducts((current) =>
        current.map((item) =>
          String(item.id) === String(product.id)
            ? {
                ...item,
                quantity: Math.max(0, Number(item.quantity || 0) - Number(orderValues.quantity)),
                availableQuantity: Math.max(
                  0,
                  Number(item.availableQuantity || 0) - Number(orderValues.quantity),
                ),
              }
            : item,
        ),
      );
      setOrderSuccess(
        response?.id ? "Order placed successfully." : `Order placed for ${product.name}.`,
      );
      setIsOrderOpen(false);
    } catch (requestError) {
      setOrderError(requestError.message || "Unable to place order right now.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  if (role === "SUPPLIER") {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  if (role && role !== "BUYER") {
    return (
      <DashboardError
        title="Access Denied"
        message="This marketplace view is available only to buyer accounts."
      />
    );
  }

  if (loading) {
    return <DashboardLoader />;
  }

  if (pageError) {
    return <DashboardError message={pageError} onRetry={() => window.location.reload()} />;
  }

  if (!product) {
    return (
      <DashboardError
        title="Product not found"
        message="The requested product is no longer available in the marketplace."
        onRetry={() => navigate("/dashboard/buyer")}
      />
    );
  }

  return (
    <div className="buyer-dashboard">
      <div className="buyer-dashboard__shell buyer-dashboard__shell--details">
        <div className="buyer-dashboard__content">
          <SearchBar
            value={search}
            cartCount={cartCount}
            userName={dashboardData?.user}
            onChange={setSearch}
            onCartClick={() => navigate("/dashboard/buyer/cart")}
          />

          <div className="buyer-details-page">
            <div className="buyer-orders-page__header">
              <button
                type="button"
                className="buyer-link-button"
                onClick={() => navigate("/dashboard/buyer")}
              >
                Back to marketplace
              </button>

              <button
                type="button"
                className="buyer-link-button"
                onClick={() => navigate("/dashboard/buyer/cart")}
              >
                View Cart
              </button>
            </div>

            {cartMessage ? (
              <div className="buyer-alert buyer-alert--success" role="status">
                {cartMessage}
              </div>
            ) : null}

            {orderSuccess ? (
              <div className="buyer-alert buyer-alert--success" role="status">
                {orderSuccess}
              </div>
            ) : null}

            {dashboardWarning ? <p className="buyer-inline-error">{dashboardWarning}</p> : null}

            <section className="buyer-details-card">
              <div className="buyer-details-card__media">
                <img src={product.imageLabel} alt={product.name} />
              </div>

              <div className="buyer-details-card__info">
                <p className="buyer-section-label">Marketplace listing</p>
                <h1>{product.name}</h1>
                <p className="buyer-details-card__description">{product.shortDescription}</p>

                <div className="buyer-details-card__meta">
                  <div>
                    <span>Supplier</span>
                    <strong>{product.supplierLabel}</strong>
                  </div>
                  <div>
                    <span>Price</span>
                    <strong>{product.currencyLabel}</strong>
                  </div>
                  <div>
                    <span>Available quantity</span>
                    <strong>{product.availableQuantity}</strong>
                  </div>
                  <div>
                    <span>Category</span>
                    <strong>{product.categoryLabel}</strong>
                  </div>
                </div>

                {!isInCart ? (
                  <label className="buyer-cart-inline-selector">
                    <span>Quantity</span>
                    <input
                      type="number"
                      min="1"
                      max={Math.max(1, Number(product.availableQuantity || 1))}
                      value={selectedQuantity}
                      onChange={handleSelectedQuantityChange}
                      disabled={isAddingToCart || product.availableQuantity <= 0}
                    />
                  </label>
                ) : null}

                <div className="buyer-details-card__actions">
                  {!isInCart ? (
                    <button
                      type="button"
                      className="buyer-button buyer-button--ghost"
                      onClick={handleAddToCart}
                      disabled={product.availableQuantity <= 0 || isAddingToCart}
                    >
                      {isAddingToCart ? "Adding..." : "Add to Cart"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="buyer-button buyer-button--primary"
                      onClick={() => navigate("/dashboard/buyer/cart")}
                    >
                      Go to Cart
                    </button>
                  )}

                  <button
                    type="button"
                    className="buyer-button buyer-button--primary"
                    onClick={() => {
                      setCartMessage("");
                      setOrderSuccess("");
                      setOrderError("");
                      setIsOrderOpen(true);
                    }}
                    disabled={product.availableQuantity <= 0}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </section>

            {relatedProducts.length > 0 ? (
              <section className="buyer-related">
                <div className="buyer-catalog__header">
                  <div>
                    <p className="buyer-section-label">More in {product.categoryLabel}</p>
                    <h2>Related products</h2>
                  </div>
                </div>

                <div className="buyer-product-grid">
                  {relatedProducts.map((item) => (
                    <article className="buyer-product-card" key={item.id}>
                      <div className="buyer-product-card__media">
                        <img src={item.imageLabel} alt={item.name} />
                      </div>
                      <div className="buyer-product-card__body">
                        <div className="buyer-product-card__title-group">
                          <h3 className="buyer-product-card__title">{item.name}</h3>
                          <p className="buyer-product-card__description">{item.shortDescription}</p>
                        </div>
                        <strong className="buyer-product-card__price">{item.currencyLabel}</strong>
                        <div className="buyer-product-card__footer">
                          <button
                            type="button"
                            className="buyer-button buyer-button--ghost"
                            onClick={() => navigate(`/dashboard/buyer/products/${item.id}`)}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>

      <OrderModal
        open={isOrderOpen}
        product={product}
        submitting={isSubmittingOrder}
        error={orderError}
        initialQuantity={1}
        onClose={() => {
          if (!isSubmittingOrder) {
            setIsOrderOpen(false);
          }
        }}
        onSubmit={handlePlaceOrder}
      />
    </div>
  );
}

export default BuyerProductDetails;
