import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchProductById } from "../api";
import { useCart } from "../context/CartContext";

function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  // FIX #20: Wrap in useCallback so useEffect has a stable reference
  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchProductById(id);
      setProduct(response.data);
    } catch (err) {
      setError("Product not found");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  if (loading) return <div className="loading">Loading product...</div>;
  if (error) {
    return (
      <div className="empty-state">
        <h2>Product Not Found</h2>
        <p>{error}</p>
        <button
          className="btn-add-cart"
          style={{ width: "auto", marginTop: "16px" }}
          onClick={() => navigate("/")}
        >
          Back to Products
        </button>
      </div>
    );
  }
  if (!product) return null;

  return (
    <div className="product-detail">
      <img
        src={product.image}
        alt={product.name}
        className="product-detail-image"
      />
      <div className="product-detail-info">
        <p className="product-card-category">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="product-detail-price">${product.price}</p>
        <p className="product-detail-description">{product.description}</p>
        <p
          className={`product-detail-stock ${
            product.stock === 0 ? "out-of-stock" : ""
          }`}
        >
          {product.stock > 0
            ? `In stock (${product.stock} available)`
            : "Out of stock"}
        </p>

        {product.stock > 0 && (
          <>
            <div className="quantity-selector">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                -
              </button>
              <span>{quantity}</span>
              <button
                onClick={() =>
                  setQuantity(Math.min(product.stock, quantity + 1))
                }
              >
                +
              </button>
            </div>

            <button className="btn-buy" onClick={handleAddToCart}>
              {addedToCart ? "Added to Cart!" : "Add to Cart"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default ProductPage;
