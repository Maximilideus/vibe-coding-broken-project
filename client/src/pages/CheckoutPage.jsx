import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { createOrder } from "../api";

function CheckoutPage() {
  const { cart, getTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    address: "",
    city: "",
    zipCode: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // FIX #16: Was calling navigate() synchronously during render — a React violation.
  // navigate() must not be called during render; use <Navigate> component instead.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Add items to your cart before checking out</p>
        <button
          className="btn-add-cart"
          style={{ width: "auto", marginTop: "16px" }}
          onClick={() => navigate("/")}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // FIX #17: The server's POST /api/orders reads from server-side cart memory,
      // but the frontend NEVER called POST /api/cart — so server cart was always empty.
      // Fix: send cart items directly in the order request body.
      // The server's orders route is updated to accept items from the request body.
      const orderPayload = {
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      await createOrder(orderPayload);
      clearCart();
      navigate("/");
      alert("Order placed successfully! Thank you for your purchase.");
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to place order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <form className="checkout-form" onSubmit={handleSubmit}>
        <h1>Checkout</h1>

        {error && <div className="error-message">{error}</div>}

        <h3 style={{ marginBottom: "16px", color: "#374151" }}>
          Shipping Address
        </h3>

        <div className="form-group">
          <label htmlFor="address">Address</label>
          <input
            id="address"
            name="address"
            type="text"
            value={formData.address}
            onChange={handleChange}
            placeholder="123 Main Street"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="city">City</label>
            <input
              id="city"
              name="city"
              type="text"
              value={formData.city}
              onChange={handleChange}
              placeholder="New York"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="zipCode">ZIP Code</label>
            <input
              id="zipCode"
              name="zipCode"
              type="text"
              value={formData.zipCode}
              onChange={handleChange}
              placeholder="10001"
              required
            />
          </div>
        </div>

        <h3 style={{ margin: "24px 0 16px", color: "#374151" }}>
          Payment Details
        </h3>

        <div className="form-group">
          <label htmlFor="cardNumber">Card Number</label>
          <input
            id="cardNumber"
            name="cardNumber"
            type="text"
            value={formData.cardNumber}
            onChange={handleChange}
            placeholder="4242 4242 4242 4242"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="cardExpiry">Expiry Date</label>
            <input
              id="cardExpiry"
              name="cardExpiry"
              type="text"
              value={formData.cardExpiry}
              onChange={handleChange}
              placeholder="MM/YY"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="cardCvc">CVC</label>
            <input
              id="cardCvc"
              name="cardCvc"
              type="text"
              value={formData.cardCvc}
              onChange={handleChange}
              placeholder="123"
              required
            />
          </div>
        </div>

        <div className="cart-summary" style={{ margin: "24px 0" }}>
          <h3 style={{ marginBottom: "16px" }}>Order Summary</h3>
          {cart.map((item) => (
            <div className="cart-summary-row" key={item.product.id}>
              <span>
                {item.product.name} x{item.quantity}
              </span>
              <span>${(item.product.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="cart-summary-row cart-summary-total">
            <span>Total</span>
            <span>${getTotal().toFixed(2)}</span>
          </div>
        </div>

        <button className="btn-checkout" type="submit" disabled={loading}>
          {loading ? "Processing..." : `Pay $${getTotal().toFixed(2)}`}
        </button>
      </form>
    </div>
  );
}

export default CheckoutPage;
