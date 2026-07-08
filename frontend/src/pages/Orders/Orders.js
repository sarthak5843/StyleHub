import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getMyOrders } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Orders.css';

const statusColors = {
  PENDING:   { bg: '#fff8e1', color: '#f59e0b' },
  CONFIRMED: { bg: '#e8f5e9', color: '#2e7d32' },
  SHIPPED:   { bg: '#e3f2fd', color: '#1565c0' },
  DELIVERED: { bg: '#e8f5e9', color: '#1b5e20' },
  CANCELLED: { bg: '#ffebee', color: '#c62828' },
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    getMyOrders()
      .then(({ data }) => setOrders(data))
      .catch((err) => {
        console.error('Orders fetch error:', err.response?.status, err.response?.data);
        toast.error('Failed to load orders. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [user, navigate]);

  if (loading) return (
    <div className="page-wrapper">
      <div className="container">
        <div className="orders-loading">
          {[...Array(3)].map((_, i) => <div key={i} className="order-skeleton" />)}
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="orders-header">
          <h1>My Orders</h1>
          <p>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</p>
        </div>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
            </svg>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here</p>
            <Link to="/products" className="btn-primary">Shop Now</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const s = statusColors[order.status] || statusColors.PENDING;
              return (
                <div key={order.id} className="order-card">
                  <div className="order-card__header">
                    <div>
                      <p className="order-card__id">Order #{order.id}</p>
                      <p className="order-card__date">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </p>
                    </div>
                    <span className="order-card__status" style={{ background: s.bg, color: s.color }}>
                      {order.status}
                    </span>
                  </div>

                  <div className="order-card__items">
                    {order.orderItems.map((item, i) => (
                      <div key={i} className="order-card__item">
                        <div className="order-card__item-info">
                          <p className="order-card__item-name">{item.productName}</p>
                          {item.selectedSize && (
                            <p className="order-card__item-size">Size: {item.selectedSize}</p>
                          )}
                        </div>
                        <div className="order-card__item-right">
                          <span>× {item.quantity}</span>
                          <span>₹{(item.priceAtPurchase * item.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="order-card__footer">
                    <p className="order-card__address">📍 {order.shippingAddress}</p>
                    <div className="order-card__footer-right">
                      <p className="order-card__total">Total: <strong>₹{order.totalAmount.toLocaleString()}</strong></p>
                      <Link to={`/orders/${order.id}/track`} className="btn-outline order-track-btn">
                        Track Order
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
