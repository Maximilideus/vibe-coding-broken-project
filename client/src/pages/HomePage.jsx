import { useState, useEffect, useCallback } from "react";
import { fetchProducts } from "../api";
import ProductCard from "../components/ProductCard";

const categories = ["all", "electronics", "sports", "home", "accessories"];

function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // FIX #19: Wrap loadProducts in useCallback so useEffect can safely depend on it.
  // Previously: loadProducts was recreated every render → stale closure warning.
  // Also adds searchQuery to useCallback deps so search works correctly.
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (activeCategory !== "all") params.category = activeCategory;
      if (searchQuery) params.search = searchQuery;

      const response = await fetchProducts(params);
      setProducts(response.data);
    } catch (err) {
      setError("Failed to load products. Please try again later.");
      console.error("Error loading products:", err);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts();
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  if (error) {
    return (
      <div className="empty-state">
        <h2>Oops!</h2>
        <p>{error}</p>
        <button
          className="btn-add-cart"
          style={{ width: "auto", marginTop: "16px" }}
          onClick={loadProducts}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Our Products</h1>
      <p className="page-subtitle">Discover our curated collection of quality items</p>

      <form onSubmit={handleSearch} style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ maxWidth: "300px" }}
          />
          <button className="btn-add-cart" style={{ width: "auto" }} type="submit">
            Search
          </button>
        </div>
      </form>

      <div className="filters">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`filter-btn ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* FIX #13 (retained): condition was inverted in original */}
      {products.length === 0 ? (
        <div className="empty-state">
          <h2>No products found</h2>
          <p>Try changing your search or filter criteria</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default HomePage;
