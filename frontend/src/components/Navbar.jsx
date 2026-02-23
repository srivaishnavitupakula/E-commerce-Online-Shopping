import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./home.css";

export default function Navbar() {
  const { cartItems } = useCart();

  const count = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <header className="navbar">
      <div className="nav-left">
        <span className="logo">⬢</span>
        <h2>ShopHub</h2>
      </div>

      <nav className="nav-center">
        <Link to="/">🏠 Home</Link>
        <Link to="/products">🛍 Products</Link>
        <Link to="/wishlist">🤍 Wishlist</Link>

        {/* CART WITH COUNT */}
        <Link to="/cart" className="cart-link">
          🛒 Cart
          {count > 0 && <span className="cart-badge">{count}</span>}
        </Link>
      </nav>

      <div className="nav-right">
        <span>👤 honey</span>
        <Link to="/logout" className="logout">
          ⇢ Logout
        </Link>
      </div>
    </header>
  );
}
