import { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getBuyerDashboard, getBuyerOrders, getCart, getProducts, placeOrder } from "../api.js";
import CategorySection from "../components/buyer/CategorySection.jsx";
import DashboardError from "../components/buyer/DashboardError.jsx";
import DashboardLoader from "../components/buyer/DashboardLoader.jsx";
import FiltersSidebar from "../components/buyer/FiltersSidebar.jsx";
import OrderModal from "../components/buyer/OrderModal.jsx";
import ProductGrid from "../components/buyer/ProductGrid.jsx";
import SearchBar from "../components/buyer/SearchBar.jsx";
import { getDashboardPath, getRole } from "../utils/auth.js";
import { sumCartQuantity } from "../utils/cart.js";
import {
  extractOrders,
  matchesAvailability,
  normalizeProducts,
} from "../utils/buyerMarketplace.js";
import "../styles/buyer-dashboard.css";

function BuyerDashboard() {
  const role = getRole();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [products, setProducts] = useState([]);
  const [ordersPayload, setOrdersPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [dashboardWarning, setDashboardWarning] = useState("");
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [filters, setFilters] = useState({
    search: "",
    category: "ALL",
    supplier: "ALL",
    availability: "ALL",
    minPrice: "",
    maxPrice: "",
    minQuantity: "",
  });
  const deferredSearch = useDeferredValue(filters.search);

  useEffect(() => {
    document.title = "Buyer Marketplace | Supply Chain";
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadMarketplace() {
      setLoading(true);
      setPageError("");
      setDashboardWarning("");

      const results = await Promise.allSettled([
        getBuyerDashboard(),
        getProducts(),
        getBuyerOrders(0),
        getCart(0),
      ]);

      if (!isMounted) {
        return;
      }

      const [dashboardResult, productsResult, ordersResult, cartResult] = results;

      if (dashboardResult.status === "fulfilled") {
        setDashboardData(dashboardResult.value);
      } else {
        setDashboardData({
          user: "Buyer",
          role: "BUYER",
          message: "Buyer dashboard is temporarily unavailable, but the marketplace is still usable.",
        });
        setDashboardWarning(
          dashboardResult.reason?.message || "Buyer dashboard details are temporarily unavailable.",
        );
      }

      if (productsResult.status === "fulfilled") {
        setProducts(normalizeProducts(productsResult.value));
      } else {
        setPageError(productsResult.reason?.message || "Unable to load products.");
      }

      if (ordersResult.status === "fulfilled") {
        setOrdersPayload(ordersResult.value);
      } else {
        console.error("Buyer orders failed to load:", ordersResult.reason);
      }

      if (cartResult.status === "fulfilled") {
        setCartCount(sumCartQuantity(cartResult.value));
      } else {
        console.error("Buyer cart failed to load:", cartResult.reason);
      }

      setLoading(false);
    }

    loadMarketplace();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
      const handleCartUpdate = () => {
      getCart(0)
        .then((items) => setCartCount(sumCartQuantity(items)))
        .catch(() => {});
    };

    window.addEventListener("buyer-cart-updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);

    return () => {
      window.removeEventListener("buyer-cart-updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
    };
  }, []);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.categoryLabel))].slice(0, 8),
    [products],
  );

  const suppliers = useMemo(
    () => ["ALL", ...new Set(products.map((product) => product.supplierLabel))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const searchTerm = deferredSearch.trim().toLowerCase();
    const minimumPrice = Number(filters.minPrice || 0);
    const maximumPrice = filters.maxPrice ? Number(filters.maxPrice) : Number.POSITIVE_INFINITY;
    const minimumQuantity = Number(filters.minQuantity || 0);

    return products.filter((product) => {
      const matchesSearch =
        !searchTerm ||
        [product.name, product.shortDescription, product.supplierLabel, product.categoryLabel]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(searchTerm));

      const matchesCategory =
        filters.category === "ALL" || product.categoryLabel === filters.category;
      const matchesSupplier =
        filters.supplier === "ALL" || product.supplierLabel === filters.supplier;
      const matchesPrice =
        product.displayPrice >= minimumPrice && product.displayPrice <= maximumPrice;
      const matchesQuantity = product.availableQuantity >= minimumQuantity;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSupplier &&
        matchesPrice &&
        matchesQuantity &&
        matchesAvailability(product, filters.availability)
      );
    });
  }, [
    deferredSearch,
    filters.availability,
    filters.category,
    filters.maxPrice,
    filters.minPrice,
    filters.minQuantity,
    filters.supplier,
    products,
  ]);

  const lowStockCount = useMemo(
    () =>
      products.filter(
        (product) => product.availableQuantity > 0 && product.availableQuantity <= 20,
      ).length,
    [products],
  );

  const pendingOrdersCount = useMemo(
    () =>
      extractOrders(ordersPayload).filter((order) => {
        const status = String(order.status || order.orderStatus || "PENDING").toUpperCase();
        return status === "PENDING" || status === "PROCESSING";
      }).length,
    [ordersPayload],
  );

  const handleFiltersChange = (nextFilters) => {
    startTransition(() => {
      setFilters(nextFilters);
    });
  };

  const handleSearchChange = (value) => {
    startTransition(() => {
      setFilters((current) => ({
        ...current,
        search: value,
      }));
    });
  };

  const handleCategorySelect = (category) => {
    startTransition(() => {
      setFilters((current) => ({
        ...current,
        category,
      }));
    });
  };

  const handleOpenOrderModal = (product) => {
    setOrderSuccess("");
    setOrderError("");
    setActiveProduct(product);
    setIsOrderOpen(true);
  };

  const handleClearFilters = () => {
    handleFiltersChange({
      search: "",
      category: "ALL",
      supplier: "ALL",
      availability: "ALL",
      minPrice: "",
      maxPrice: "",
      minQuantity: "",
    });
  };

  const handlePlaceOrder = async (orderValues) => {
    if (!activeProduct) {
      return;
    }

    setIsSubmittingOrder(true);
    setOrderError("");
    setOrderSuccess("");

    try {
      const response = await placeOrder({
        productId: Number(activeProduct.id),
        buyerId: 0,
        supplierId: Number(activeProduct.supplierId || 0) || null,
        quantity: Number(orderValues.quantity),
        totalPrice: Number(activeProduct.displayPrice || 0) * Number(orderValues.quantity),
      });

      setProducts((current) =>
        current.map((product) =>
          Number(product.id) === Number(activeProduct.id)
            ? {
                ...product,
                quantity: Math.max(0, Number(product.quantity || 0) - Number(orderValues.quantity)),
                availableQuantity: Math.max(
                  0,
                  Number(product.availableQuantity || 0) - Number(orderValues.quantity),
                ),
              }
            : product,
        ),
      );

      const nextOrder = {
        id: Date.now(),
        productId: Number(activeProduct.id),
        quantity: Number(orderValues.quantity),
        totalPrice: Number(activeProduct.displayPrice || 0) * Number(orderValues.quantity),
        status: "PENDING",
      };

      setOrderSuccess(
        response?.id ? "Order placed successfully." : `Order placed for ${activeProduct.name}.`,
      );
      setOrdersPayload((current) => {
        if (Array.isArray(current)) {
          return [nextOrder, ...current];
        }

        if (Array.isArray(current?.orders)) {
          return {
            ...current,
            orders: [nextOrder, ...current.orders],
          };
        }

        return {
          ...(current || {}),
          message: current?.message || "Authenticated order list access granted.",
          orders: [nextOrder, ...extractOrders(current)],
        };
      });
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
        message="This marketplace is available only to buyer accounts."
      />
    );
  }

  if (loading) {
    return <DashboardLoader />;
  }

  if (pageError) {
    return <DashboardError message={pageError} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="buyer-dashboard">
      <div className="buyer-dashboard__shell buyer-dashboard__shell--marketplace">
        <div className="buyer-dashboard__content">
          <SearchBar
            value={filters.search}
            cartCount={cartCount}
            userName={dashboardData?.user}
            onChange={handleSearchChange}
            onCartClick={() => navigate("/dashboard/buyer/cart")}
          />

          <CategorySection
            categories={categories}
            activeCategory={filters.category}
            onSelect={handleCategorySelect}
          />

          {orderSuccess ? (
            <div className="buyer-alert buyer-alert--success" role="status">
              {orderSuccess}
            </div>
          ) : null}

          {dashboardWarning ? (
            <p className="buyer-inline-error" role="status">
              {dashboardWarning}
            </p>
          ) : null}

          <div className="buyer-marketplace__body">
            <aside className="buyer-marketplace__sidebar">
              <FiltersSidebar
                filters={filters}
                suppliers={suppliers}
                lowStockCount={lowStockCount}
                onChange={handleFiltersChange}
                onClear={handleClearFilters}
              />
            </aside>

            <main className="buyer-marketplace__main">
              <section className="buyer-marketplace__hero">
                <div>
                  <p className="buyer-section-label">Buyer marketplace</p>
                  <h1>Source products from verified suppliers in one clean catalog.</h1>
                  <p>
                    Compare pricing, inventory, and supplier coverage with a marketplace layout
                    built for easy product browsing.
                  </p>
                  <div className="buyer-marketplace__hero-actions">
                    <button
                      type="button"
                      className="buyer-button buyer-button--primary"
                      onClick={() => navigate("/dashboard/buyer/cart")}
                    >
                      Cart
                    </button>
                    <button
                      type="button"
                      className="buyer-button buyer-button--ghost"
                      onClick={() => navigate("/dashboard/buyer/orders")}
                    >
                      My Orders
                    </button>
                  </div>
                </div>

                <div className="buyer-marketplace__hero-stats">
                  <div>
                    <span>Products</span>
                    <strong>{products.length}</strong>
                  </div>
                  <div>
                    <span>Pending orders</span>
                    <strong>{pendingOrdersCount}</strong>
                  </div>
                  <div>
                    <span>In cart</span>
                    <strong>{cartCount}</strong>
                  </div>
                </div>
              </section>

              <ProductGrid
                products={filteredProducts}
                totalProducts={products.length}
                onViewDetails={(product) => navigate(`/dashboard/buyer/products/${product.id}`)}
                onOrder={handleOpenOrderModal}
                onClearFilters={handleClearFilters}
              />
            </main>
          </div>
        </div>
      </div>

      <OrderModal
        open={isOrderOpen}
        product={activeProduct}
        submitting={isSubmittingOrder}
        error={orderError}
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

export default BuyerDashboard;
