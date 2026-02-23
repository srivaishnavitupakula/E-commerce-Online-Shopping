import "./home.css"

const categories = [
  { name: "Electronics", icon: "📦" },
  { name: "Fashion", icon: "👕" },
  { name: "Home & Decor", icon: "🏠" },
  { name: "Sports", icon: "🏋️" },
  { name: "Beauty", icon: "💄" },
  { name: "Books", icon: "📚" },
  { name: "Toys", icon: "🧸" },
  { name: "Grocery", icon: "🛒" }
];

export default function Categories() {
  return (
    <section className="category-section">
      <h3 className="category-title">
        ⬢ Shop by Category
      </h3>

      <div className="category-grid">
        {categories.map((cat, index) => (
          <div className="category-card" key={index}>
            <div className="category-icon">{cat.icon}</div>
            <p>{cat.name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
