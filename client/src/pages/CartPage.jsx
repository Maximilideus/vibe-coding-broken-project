import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import CartItem from "../components/CartItem";

function CartPage() {
  const { cart, getTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // BUG FIX #14: handleRemoveItem was broken — it referenced undefined "item" variable
  // and called cart.filter() without setCart(), so nothing was removed.
  // Since CartItem already calls useCart().removeItem() internally, this dead handler
  // isn't needed at all — removing it.

  const handleCheckout = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  if (cart.length === 0) {
    return (
      <div className="cart-empty">
        <h2>Your cart is empty</h2>
        <p>Add some products to get started!</p>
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

  return (
    <div>
      <h1 className="page-title">Shopping Cart</h1>
      <p className="page-subtitle">{cart.length} item(s) in your cart</p>

      <div className="cart-items">
        {cart.map((item) => (
          <CartItem key={item.product.id} item={item} />
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-summary-row">
          <span>Subtotal</span>
          <span>${getTotal().toFixed(2)}</span>
        </div>
        <div className="cart-summary-row">
          <span>Shipping</span>
          <span>Free</span>
        </div>
        <div className="cart-summary-row cart-summary-total">
          <span>Total</span>
          <span>${getTotal().toFixed(2)}</span>
        </div>

        <button className="btn-checkout" onClick={handleCheckout}>
          {user ? "Proceed to Checkout" : "Login to Checkout"}
        </button>

        <button
          className="btn-remove"
          style={{ width: "100%", marginTop: "8px" }}
          onClick={clearCart}
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
}

export default CartPage;
