import { useState } from "react";
import { addProduct } from "../api.js";

function AddProduct({ onProductAdded }) {
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    category: "",
    sku: "",
    imageUrl: "",
    price: "",
    quantity: "",
    minOrderQuantity: "1",
  });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setNewProduct((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await addProduct({
        ...newProduct,
        price: Number(newProduct.price),
        quantity: Number(newProduct.quantity),
        minOrderQuantity: Number(newProduct.minOrderQuantity || 1),
      });
      setNewProduct({
        name: "",
        description: "",
        category: "",
        sku: "",
        imageUrl: "",
        price: "",
        quantity: "",
        minOrderQuantity: "1",
      });
      onProductAdded();
    } catch (requestError) {
      setError(requestError.message || "Unable to add product.");
    }
  };

  return (
    <div className="panel form-panel">
      <h3>Add Product</h3>
      <form className="grid-form" onSubmit={handleSubmit}>
        <input name="name" value={newProduct.name} onChange={handleChange} placeholder="Name" required />
        <input
          name="description"
          value={newProduct.description}
          onChange={handleChange}
          placeholder="Description"
          required
        />
        <input
          name="category"
          value={newProduct.category}
          onChange={handleChange}
          placeholder="Category"
          required
        />
        <input name="sku" value={newProduct.sku} onChange={handleChange} placeholder="SKU" required />
        <input
          name="imageUrl"
          value={newProduct.imageUrl}
          onChange={handleChange}
          placeholder="Image URL"
        />
        <input
          name="price"
          type="number"
          value={newProduct.price}
          onChange={handleChange}
          placeholder="Price"
          required
        />
        <input
          name="quantity"
          type="number"
          value={newProduct.quantity}
          onChange={handleChange}
          placeholder="Quantity"
          required
        />
        <input
          name="minOrderQuantity"
          type="number"
          min="1"
          value={newProduct.minOrderQuantity}
          onChange={handleChange}
          placeholder="Min order quantity"
        />
        <button type="submit">Add Product</button>
      </form>
      {error ? <p className="auth-error">{error}</p> : null}
    </div>
  );
}

export default AddProduct;
