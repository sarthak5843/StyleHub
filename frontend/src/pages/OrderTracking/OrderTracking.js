import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getMyOrders } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './OrderTracking.css';

const STEPS = [
  {
    key: 'PENDING',
    label: 'Order Placed',
    desc: 'Your order has been received',
    icon: '📋',
  },
  {
    key: 'CONFIRMED',
    label: 'Confirmed',
    desc: 'Your order is confirmed and being prepared',
    icon: '✅',
  },
  {
    key: 'SHIPPED',
    label: 'Shipped',
    desc: 'Your order is on the way',
    icon: '🚚',
  },
  {
    key: 'DELIVERED',
    label: 'Delivered',
    desc: 'Your order has been delivered',
    icon: '🎉',
  },
];

// Returns which step index is currently active
const getStepIndex = (status) => {
  if (status === 'CANCELLED') return -1;
  return STEPS.findIndex(s => s.key === status);
};

const OrderTracking = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    getMyOrders()
      .then(({ data }) => {
        const found = data.find(o => o.id === Number(id));
        if (!found) navigate('/orders');
        else setOrder(found);
      })
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  if (loading) return (
    <div className="page-wrapper">
      <div className="container">
        <div className="tracking-skeleton" />
      </div>
    </div>
  );

  if (!order) return null;

  const activeStep = getStepIndex(order.status);
  const isCancelled = order.status === 'CANCELLED';

  // Estimate delivery date from order creation
  const deliveryDate = new Date(order.createdAt);
  deliveryDate.setDate(deliveryDate.getDate() + 7);
  const formattedDelivery = deliveryDate.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="tracking-page">

          {/* Header */}
          <div className="tracking-header">
            <Link to="/orders" className="tracking-back">← Back to Orders</Link>
            <div className="tracking-header__info">
              <h1>Track Order <span>#{order.id}</span></h1>
              <p>Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}</p>
            </div>
          </div>

          {/* Cancelled State */}
          {isCancelled ? (
            <div className="tracking-cancelled">
              <span>❌</span>
              <h3>Order Cancelled</h3>
              <p>This order has been cancelled.</p>
              <Link to="/products" className="btn-primary">Shop Again</Link>
            </div>
          ) : (
            <>
              {/* Progress Stepper */}
              <div className="tracking-stepper">
                {STEPS.map((step, index) => {
                  const isCompleted = index < activeStep;
                  const isActive    = index === activeStep;
                  return (
                    <div key={step.key} className="tracking-step-wrap">
                      {/* Connector line (not before first step) */}
                      {index > 0 && (
                        <div className={`tracking-connector ${isCompleted || isActive ? 'filled' : ''}`} />
                      )}
                      <div className={`tracking-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
                        <div className="tracking-step__circle">
                          {isCompleted ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : (
                            <span>{step.icon}</span>
                          )}
                        </div>
                        <div className="tracking-step__info">
                          <p className="tracking-step__label">{step.label}</p>
                          <p className="tracking-step__desc">{step.desc}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery estimate */}
              {order.status !== 'DELIVERED' && (
                <div className="tracking-eta">
                  <span>🗓</span>
                  <p>Estimated delivery by <strong>{formattedDelivery}</strong></p>
                </div>
              )}
            </>
          )}

          {/* Order Details */}
          <div className="tracking-details">
            <h3>Order Details</h3>
            <div className="tracking-items">
              {order.orderItems.map((item, i) => (
                <div key={i} className="tracking-item">
                  <div>
                    <p className="tracking-item__name">{item.productName}</p>
                    {item.selectedSize && (
                      <p className="tracking-item__size">Size: {item.selectedSize}</p>
                    )}
                  </div>
                  <div className="tracking-item__right">
                    <span>× {item.quantity}</span>
                    <span>₹{(item.priceAtPurchase * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="tracking-summary">
              {order.discountAmount > 0 && (
                <div className="tracking-summary__row">
                  <span>Discount</span>
                  <span className="tracking-summary__discount">- ₹{Number(order.discountAmount).toLocaleString()}</span>
                </div>
              )}
              <div className="tracking-summary__row tracking-summary__row--total">
                <span>Total</span>
                <span>₹{Number(order.totalAmount).toLocaleString()}</span>
              </div>
            </div>

            <div className="tracking-address">
              <span>📍</span>
              <p>{order.shippingAddress}</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
