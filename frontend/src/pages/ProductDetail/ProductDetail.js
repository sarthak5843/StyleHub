import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getProductById } from '../../services/api';
import { useCart } from '../../context/CartContext';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    getProductById(id)
      .then(({ data }) => {
        setProduct(data);
        if (data.sizes) setSelectedSize(data.sizes.split(',')[0].trim());
      })
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (product.sizes && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    for (let i = 0; i < quantity; i++) addToCart(product, selectedSize);
    toast.success(`${product.name} added to cart!`);
  };

  if (loading) return (
    <div className="page-wrapper">
      <div className="container">
        <div className="detail-skeleton" />
      </div>
    </div>
  );

  if (!product) return null;

  const sizes = product.sizes ? product.sizes.split(',').map(s => s.trim()) : [];

  return (
    <div className="page-wrapper">
      <div className="container">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Shop</Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <div className="detail-layout">

          {/* Image */}
          <div className="detail-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="detail-image__placeholder">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <path d="M21 15l-5-5L5 21"/>
                </svg>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-info">
            <p className="detail-brand">{product.brand || product.categoryName}</p>
            <h1 className="detail-name">{product.name}</h1>
            <p className="detail-price">₹{product.price.toLocaleString()}</p>

            <div className="detail-divider" />

            {product.description && (
              <p className="detail-description">{product.description}</p>
            )}

            {/* Size selector */}
            {sizes.length > 0 && (
              <div className="detail-sizes">
                <p className="detail-label">Size: <strong>{selectedSize}</strong></p>
                <div className="detail-sizes__grid">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? 'size-btn--active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="detail-quantity">
              <p className="detail-label">Quantity</p>
              <div className="quantity-control">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <p className="detail-stock">{product.stock} in stock</p>
            </div>

            <div className="detail-divider" />

            {/* Actions */}
            <div className="detail-actions">
              <button
                className="btn-primary detail-add-btn"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <Link to="/cart" className="btn-outline detail-cart-btn">View Cart</Link>
            </div>

            {/* Meta */}
            <div className="detail-meta">
              <p><span>Category:</span> {product.categoryName}</p>
              {product.brand && <p><span>Brand:</span> {product.brand}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
