import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Header() {
  const { user, logout } = useAuth();
  const { getItemCount } = useCart();

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="header-logo">
          Shop<span>It</span>
        </Link>

        <nav className="header-nav">
          <Link to="/">Products</Link>
          <Link to="/cart">
            Cart
            {getItemCount() > 0 && (
              <span className="cart-badge">{getItemCount()}</span>
            )}
          </Link>

          {user ? (
            <>
              <span>Hello, {user.name}</span>
              <button className="btn-logout" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
