import { useCart } from "../context/CartContext";
import "../styles/cart.css";
import Footer from "../components/Footer";

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart } = useCart();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return (
    <>
      <div className="cart-container">
        <h2>Shopping Cart</h2>

        {/* COLUMN HEADERS */}
        <div className="header-row">
          <div>Product</div>
          <div>Price</div>
          <div>Quantity</div>
          <div>Total</div>
          <div>Action</div>
        </div>

        <div className="cart-content">
          {/* LEFT SIDE */}
          <div className="cart-items">
            {cartItems.length === 0 ? (
              <p>Your cart is empty</p>
            ) : (
              cartItems.map((item) => (
                <div className="cart-item" key={item._id}>
                  {/* PRODUCT */}
                  <div className="item-details">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <h4>{item.name}</h4>
                      <p>{item.category}</p>
                    </div>
                  </div>

                  {/* PRICE */}
                  <div className="price">
                    ₹{item.price.toFixed(2)}
                  </div>

                  {/* QUANTITY */}
                  <div className="quantity">
                    <button
                      onClick={() =>
                        updateQuantity(item._id, item.quantity - 1)
                      }
                      disabled={item.quantity === 1}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item._id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  {/* TOTAL */}
                  <div className="total">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>

                  {/* DELETE */}
                  <button
                    className="delete"
                    onClick={() => removeFromCart(item._id)}
                  >
                    🗑
                  </button>
                </div>
              ))
            )}

            <a href="/products" className="continue">
              <b>← Continue Shopping</b>
            </a>
          </div>

          {/* RIGHT SIDE */}
          <div className="summary">
            <h3>Order Summary</h3>

            <div className="row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="row">
              <span>Shipping</span>
              <span className="free">Free</span>
            </div>

            <p className="green">Free shipping applied!</p>

            <div className="row">
              <span>Tax (8%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>

            <hr />

            <div className="row total">
              <strong>Total</strong>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

            <button className="checkout">
              Proceed to Checkout
            </button>

            <p className="ssl">
              Secure checkout powered by SSL
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Cart;
