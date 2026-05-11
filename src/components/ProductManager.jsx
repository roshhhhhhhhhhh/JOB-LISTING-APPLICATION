import { useEffect, useState } from "react";
import AddProduct from "./AddProduct.jsx";
import { deleteProduct, getProducts, getSupplierProducts, updateProduct } from "../api.js";

function ProductManager({ canManage = false }) {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setError("");
      const data = await (canManage ? getSupplierProducts() : getProducts());
      setProducts(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.message || "Unable to load products.");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [canManage]);

  const handleEdit = (product) => {
    setEditingProduct({ ...product });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditingProduct((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleUpdate = async () => {
    try {
      setError("");
      await updateProduct(editingProduct.id, {
        ...editingProduct,
        price: Number(editingProduct.price),
        quantity: Number(editingProduct.quantity),
        minOrderQuantity: Number(editingProduct.minOrderQuantity || 1),
      });
      setEditingProduct(null);
      fetchProducts();
    } catch (requestError) {
      setError(requestError.message || "Unable to update product.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) {
      return;
    }

    try {
      setError("");
      await deleteProduct(id);
      fetchProducts();
    } catch (requestError) {
      setError(requestError.message || "Unable to delete product.");
    }
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Inventory</p>
          <h2>Products</h2>
        </div>
        <p className="panel-copy">
          {canManage
            ? "Suppliers can add, edit, and remove their own products."
            : "Buyers can browse authenticated product data."}
        </p>
      </div>

      {canManage ? <AddProduct onProductAdded={fetchProducts} /> : null}
      {error ? <p className="auth-error">{error}</p> : null}

      {editingProduct ? (
        <div className="panel form-panel">
          <h3>Edit Product</h3>
          <div className="grid-form">
            <input
              name="name"
              value={editingProduct.name}
              onChange={handleEditChange}
              placeholder="Name"
            />
            <input
              name="description"
              value={editingProduct.description}
              onChange={handleEditChange}
              placeholder="Description"
            />
            <input
              name="category"
              value={editingProduct.category || ""}
              onChange={handleEditChange}
              placeholder="Category"
            />
            <input
              name="sku"
              value={editingProduct.sku || ""}
              onChange={handleEditChange}
              placeholder="SKU"
            />
            <input
              name="imageUrl"
              value={editingProduct.imageUrl || ""}
              onChange={handleEditChange}
              placeholder="Image URL"
            />
            <input
              name="price"
              type="number"
              value={editingProduct.price}
              onChange={handleEditChange}
              placeholder="Price"
            />
            <input
              name="quantity"
              type="number"
              value={editingProduct.quantity}
              onChange={handleEditChange}
              placeholder="Quantity"
            />
            <input
              name="minOrderQuantity"
              type="number"
              min="1"
              value={editingProduct.minOrderQuantity || 1}
              onChange={handleEditChange}
              placeholder="Min order quantity"
            />
          </div>
          <div className="inline-actions">
            <button type="button" onClick={handleUpdate}>
              Update Product
            </button>
            <button type="button" className="ghost-button" onClick={() => setEditingProduct(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="product-grid">
        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((product) => (
            <article className="product-card" key={product.id}>
              <div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
              </div>
              <div className="product-meta">
                <span>Category: {product.category || "General Supplies"}</span>
                <span>SKU: {product.sku || "Not set"}</span>
                <span>Price: Rs. {Number(product.price || 0).toFixed(2)}</span>
                <span>Quantity: {product.quantity}</span>
                <span>Min order: {product.minOrderQuantity || 1}</span>
              </div>
              {canManage ? (
                <div className="inline-actions">
                  <button type="button" onClick={() => handleEdit(product)}>
                    Edit
                  </button>
                  <button type="button" className="danger-button" onClick={() => handleDelete(product.id)}>
                    Delete
                  </button>
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default ProductManager;
