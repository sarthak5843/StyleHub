import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategories } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import './Home.css';

// Map category names to beautiful Unsplash images
const CATEGORY_IMAGES = {
  'men':         'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80',
  'women':       'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80',
  'kids':        'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=600&q=80',
  'accessories': 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=600&q=80',
};

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80',
  'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=600&q=80',
  'https://images.unsplash.com/photo-1523779917675-b6ed3a42a561?w=600&q=80',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
];

const getCategoryImage = (name, index) => {
  const key = name.toLowerCase().trim();
  // Exact match first
  if (CATEGORY_IMAGES[key]) return CATEGORY_IMAGES[key];
  // Fallback to index-based default image
  return DEFAULT_IMAGES[index % DEFAULT_IMAGES.length];
};

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    getProducts().then(({ data }) => setProducts(data.slice(0, 8))).catch(() => {});
    getCategories().then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  return (
    <div className="home">

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="hero__content">
          <p className="hero__tag">New Collection 2025</p>
          <h1 className="hero__title">Elevate Your<br />Personal Style</h1>
          <p className="hero__subtitle">
            Discover premium fashion curated for the modern individual.
            Quality that speaks, style that lasts.
          </p>
          <div className="hero__actions">
            <Link to="/products" className="btn-primary">Shop Now</Link>
            <Link to="/products" className="btn-outline hero__outline">Explore Collection</Link>
          </div>
        </div>
        <div className="hero__scroll">
          <span>Scroll</span>
          <div className="hero__scroll-line" />
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="stats">
        <div className="container">
          <div className="stats__grid">
            {[
              { number: '500+', label: 'Premium Products' },
              { number: '50K+', label: 'Happy Customers' },
              { number: '100%', label: 'Authentic Quality' },
              { number: '24/7', label: 'Customer Support' },
            ].map((s) => (
              <div key={s.label} className="stats__item">
                <h3>{s.number}</h3>
                <p>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      {categories.length > 0 && (
        <section className="categories">
          <div className="container">
            <div className="section-header">
              <p className="section-tag">Browse By</p>
              <h2>Shop Categories</h2>
            </div>
            <div className="categories__grid">
              {categories.map((cat, index) => (
                <Link
                  to={`/products?categoryId=${cat.id}`}
                  key={cat.id}
                  className="category-card"
                >
                  <img
                    src={getCategoryImage(cat.name, index)}
                    alt={cat.name}
                    className="category-card__img"
                  />
                  <div className="category-card__overlay" />
                  <div className="category-card__content">
                    <h3>{cat.name}</h3>
                    <span>Shop Now →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ── */}
      {products.length > 0 && (
        <section className="featured">
          <div className="container">
            <div className="section-header">
              <p className="section-tag">Hand Picked</p>
              <h2>Featured Products</h2>
            </div>
            <div className="products__grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="featured__cta">
              <Link to="/products" className="btn-outline">View All Products</Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Banner ── */}
      <section className="banner">
        <div className="banner__content">
          <p className="section-tag" style={{ color: 'var(--gold)' }}>Limited Time</p>
          <h2>Get 20% Off Your First Order</h2>
          <p>Create an account and enjoy exclusive member discounts</p>
          <Link to={user ? '/products' : '/register'} className="btn-gold">
            {user ? 'Shop Now' : 'Claim Offer'}
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Home;
