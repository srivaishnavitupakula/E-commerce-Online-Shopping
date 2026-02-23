import "./trending.css";
import s1 from "../assets/s1.jpg";
import s2 from "../assets/s2.jpg";
import s3 from "../assets/s3.jpg";
import s4 from "../assets/s4.jpg";
import { useCart } from "../context/CartContext";

const products = [
  {
    _id: "1",
    name: "Wireless Headphones Pro",
    rating: 4.8,
    reviews: 245,
    price: 299.99,
    image: s1
  },
  {
    _id: "2",
    name: "Designer Winter Jacket",
    rating: 4.6,
    reviews: 128,
    price: 189.99,
    image: s2
  },
  {
    _id: "3",
    name: "Modern Sofa Set",
    rating: 4.9,
    reviews: 89,
    price: 1299.99,
    image: s3
  },
  {
    _id: "4",
    name: "Fitness Yoga Mat Pro",
    rating: 4.7,
    reviews: 312,
    price: 49.99,
    image: s4
  }
];

export default function TrendingProducts() {
  const { addToCart } = useCart(); // ✅ get function from context

  return (
    <section className="trending-section">
      <h2 className="trending-title">📈 Trending Products</h2>

      <div className="trending-grid">
        {products.map((item) => (
          <div className="product-card" key={item._id}>
            <img src={item.image} alt={item.name} />

            <div className="product-info">
              <h3>{item.name}</h3>

              <div className="rating">
                ⭐ {item.rating} <span>({item.reviews})</span>
              </div>

              <div className="product-footer">
                <span className="price">₹{item.price}</span>

                {/* ✅ WORKING BUTTON */}
                <button onClick={() => addToCart(item)}>
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="view-all">
        <button className="view-btn">View All Products</button>
      </div>
    </section>
  );
}
