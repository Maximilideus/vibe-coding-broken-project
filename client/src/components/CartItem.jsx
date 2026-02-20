import { useCart } from "../context/CartContext";

function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="cart-item">
      <img
        src={item.product.image}
        alt={item.product.name}
        className="cart-item-image"
      />
      <div className="cart-item-details">
        <h3 className="cart-item-name">{item.product.name}</h3>
        <p className="cart-item-price">${item.product.price}</p>
      </div>
      <div className="cart-item-quantity">
        <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
          -
        </button>
        <span>{item.quantity}</span>
        <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
          +
        </button>
      </div>
      <p style={{ fontWeight: 600, minWidth: "80px", textAlign: "right" }}>
        ${(item.product.price * item.quantity).toFixed(2)}
      </p>
      <button className="btn-remove" onClick={() => removeItem(item.product.id)}>
        Remove
      </button>
    </div>
  );
}

export default CartItem;
