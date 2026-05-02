import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getProducts, getCategories, getProductsByCategory, searchProducts } from '../../services/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);
  const [priceRange, setPriceRange] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryId = params.get('categoryId');
    if (categoryId) setActiveCategory(Number(categoryId));
  }, [location.search]);

  useEffect(() => {
    getCategories().then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setPriceRange(null);
    const request = activeCategory ? getProductsByCategory(activeCategory) : getProducts();
    request
      .then(({ data }) => { setAllProducts(data); setProducts(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCategory]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    searchProducts(searchQuery)
      .then(({ data }) => { setAllProducts(data); setProducts(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handleCategoryClick = (id) => {
    setActiveCategory(id);
    setSearchQuery('');
    setPriceRange(null);
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setActiveCategory(null);
    setPriceRange(null);
    setLoading(true);
    getProducts()
      .then(({ data }) => { setAllProducts(data); setProducts(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handlePriceFilter = (range) => {
    if (priceRange?.label === range.label) {
      setPriceRange(null);
      setProducts(allProducts);
    } else {
      setPriceRange(range);
      setProducts(allProducts.filter(p => p.price >= range.min && p.price < range.max));
    }
  };

  const priceRanges = [
    { label: 'Under ₹500',     min: 0,    max: 500 },
    { label: '₹500 - ₹1,000', min: 500,  max: 1000 },
    { label: '₹1,000 - ₹2,000', min: 1000, max: 2000 },
    { label: '₹2,000 - ₹5,000', min: 2000, max: 5000 },
    { label: 'Above ₹5,000',  min: 5000, max: Infinity },
  ];

  return (
    <div className="products-page">

      {/* ── Shop Hero Banner ── */}
      <div className="shop-hero">
        <div className="shop-hero__bg" />
        <div className="shop-hero__content">
          <p className="shop-hero__tag">New Collection 2025</p>
          <h1 className="shop-hero__title">
            {activeCategory ? categories.find(c => c.id === activeCategory)?.name : 'Shop All Products'}
          </h1>
          <p className="shop-hero__sub">{products.length} premium styles curated for you</p>
        </div>
      </div>

      {/* ── Horizontal Filter Bar ── */}
      <div className="filter-bar">
        <div className="container">
          <div className="filter-bar__inner">

            {/* Search */}
            <form onSubmit={handleSearch} className="filter-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            <div className="filter-bar__divider" />

            {/* Categories */}
            <div className="filter-chips">
              <button
                className={`filter-chip ${!activeCategory ? 'active' : ''}`}
                onClick={handleClearAll}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  className={`filter-chip ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="filter-bar__divider" />

            {/* Price Range */}
            <div className="filter-chips">
              {priceRanges.map(range => (
                <button
                  key={range.label}
                  className={`filter-chip filter-chip--price ${priceRange?.label === range.label ? 'active' : ''}`}
                  onClick={() => handlePriceFilter(range)}
                >
                  {range.label}
                </button>
              ))}
            </div>

            {/* Active filters count */}
            {(activeCategory || priceRange || searchQuery) && (
              <button className="filter-clear" onClick={handleClearAll}>
                Clear All ✕
              </button>
            )}

          </div>
        </div>
      </div>

      {/* ── Products Grid ── */}
      <div className="container">
        <div className="products-results">
          <p className="products-count">
            Showing <strong>{products.length}</strong> products
            {activeCategory && ` in ${categories.find(c => c.id === activeCategory)?.name}`}
            {priceRange && ` · ${priceRange.label}`}
          </p>
        </div>

        {loading ? (
          <div className="products-loading">
            {[...Array(12)].map((_, i) => <div key={i} className="product-skeleton" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="products-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <h3>No products found</h3>
            <p>Try a different search or filter</p>
            <button className="btn-primary" onClick={handleClearAll}>View All</button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Products;
