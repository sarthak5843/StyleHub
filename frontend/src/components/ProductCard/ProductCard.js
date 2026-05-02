import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../../context/CartContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault(); // don't navigate to product page
    const sizes = product.sizes ? product.sizes.split(',') : [];
    const defaultSize = sizes[0] || 'One Size';
    addToCart(product, defaultSize);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-card__image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <div className="product-card__placeholder">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
          </div>
        )}
        <div className="product-card__actions">
          <button className="product-card__cart-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>
        </div>
        {product.stock < 10 && product.stock > 0 && (
          <span className="product-card__badge">Only {product.stock} left</span>
        )}
        {product.stock === 0 && (
          <span className="product-card__badge product-card__badge--out">Out of Stock</span>
        )}
      </div>

      <div className="product-card__info">
        <p className="product-card__brand">{product.brand || product.categoryName}</p>
        <h3 className="product-card__name">{product.name}</h3>
        <div className="product-card__footer">
          <span className="product-card__price">₹{product.price.toLocaleString()}</span>
          {product.sizes && (
            <div className="product-card__sizes">
              {product.sizes.split(',').slice(0, 3).map((s) => (
                <span key={s}>{s.trim()}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
