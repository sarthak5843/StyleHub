import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCategories } from '../../services/api';
import './Footer.css';

const Footer = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories().then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const handleCategoryClick = (categoryId) => {
    navigate(`/products?categoryId=${categoryId}`);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="container">
          <div className="footer__grid">

            <div className="footer__brand">
              <Link to="/" onClick={() => window.scrollTo(0, 0)}>
                <h2 className="footer__logo">Style<span>Hub</span></h2>
              </Link>
              <p>Premium fashion for the modern individual. Curated collections that define your style.</p>
            </div>

            <div className="footer__col">
              <h4>Shop</h4>
              <ul>
                <li>
                  <Link to="/products" onClick={() => window.scrollTo(0, 0)}>
                    All Products
                  </Link>
                </li>
                {categories.slice(0, 4).map(cat => (
                  <li key={cat.id}>
                    <button onClick={() => handleCategoryClick(cat.id)}>
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer__col">
              <h4>Account</h4>
              <ul>
                {user ? (
                  <>
                    <li><Link to="/orders" onClick={() => window.scrollTo(0, 0)}>My Orders</Link></li>
                    <li><Link to="/cart" onClick={() => window.scrollTo(0, 0)}>My Cart</Link></li>
                    {user.role === 'ROLE_ADMIN' && (
                      <li><Link to="/admin" onClick={() => window.scrollTo(0, 0)}>Admin Panel</Link></li>
                    )}
                  </>
                ) : (
                  <>
                    <li><Link to="/login" onClick={() => window.scrollTo(0, 0)}>Login</Link></li>
                    <li><Link to="/register" onClick={() => window.scrollTo(0, 0)}>Register</Link></li>
                    <li><Link to="/cart" onClick={() => window.scrollTo(0, 0)}>Cart</Link></li>
                  </>
                )}
              </ul>
            </div>

            <div className="footer__col">
              <h4>Help</h4>
              <ul>
                <li><Link to="/shipping" onClick={() => window.scrollTo(0, 0)}>Shipping Policy</Link></li>
                <li><Link to="/returns" onClick={() => window.scrollTo(0, 0)}>Returns</Link></li>
                <li><Link to="/size-guide" onClick={() => window.scrollTo(0, 0)}>Size Guide</Link></li>
                <li><Link to="/contact" onClick={() => window.scrollTo(0, 0)}>Contact Us</Link></li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container">
          <p>© 2025 StyleHub. All rights reserved.</p>
          <p>Made with ❤️ for fashion lovers</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
