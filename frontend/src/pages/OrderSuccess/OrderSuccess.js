import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import './OrderSuccess.css';

const OrderSuccess = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  // If someone visits this page directly without order data, send them home
  useEffect(() => {
    if (!state?.order) navigate('/');
  }, [state, navigate]);

  if (!state?.order) return null;

  const { order } = state;

  // Estimate delivery: 5-7 days from now
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 7);
  const formattedDelivery = deliveryDate.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="success-page">

          {/* Animated checkmark */}
          <div className="success-icon">
            <svg viewBox="0 0 52 52" className="success-icon__svg">
              <circle className="success-icon__circle" cx="26" cy="26" r="25" fill="none" />
              <path className="success-icon__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
          </div>

          <h1 className="success-title">Order Placed Successfully!</h1>
          <p className="success-subtitle">
            Thank you for shopping with StyleHub. Your order has been confirmed.
          </p>

          {/* Order Info Card */}
          <div className="success-card">
            <div className="success-card__header">
              <div>
                <p className="success-card__label">Order ID</p>
                <p className="success-card__value">#{order.id}</p>
              </div>
              <div>
                <p className="success-card__label">Estimated Delivery</p>
                <p className="success-card__value">{formattedDelivery}</p>
              </div>
              <div>
                <p className="success-card__label">Payment</p>
                <p className="success-card__value success-card__value--green">
                  {state.paymentId ? 'Paid via Razorpay' : 'Confirmed'}
                </p>
              </div>
            </div>

            {/* Items */}
            <div className="success-items">
              <p className="success-items__title">Items Ordered</p>
              {order.orderItems.map((item, i) => (
                <div key={i} className="success-item">
                  <div className="success-item__info">
                    <p className="success-item__name">{item.productName}</p>
                    {item.selectedSize && (
                      <p className="success-item__size">Size: {item.selectedSize}</p>
                    )}
                  </div>
                  <div className="success-item__right">
                    <span>× {item.quantity}</span>
                    <span>₹{(item.priceAtPurchase * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="success-total">
              {order.discountAmount > 0 && (
                <div className="success-total__row">
                  <span>Discount Applied</span>
                  <span className="success-total__discount">- ₹{Number(order.discountAmount).toLocaleString()}</span>
                </div>
              )}
              <div className="success-total__row success-total__row--final">
                <span>Total Paid</span>
                <span>₹{Number(order.totalAmount).toLocaleString()}</span>
              </div>
            </div>

            {/* Shipping */}
            <div className="success-address">
              <span>📍</span>
              <p>{order.shippingAddress}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="success-actions">
            <Link to={`/orders/${order.id}/track`} className="btn-primary">
              Track Order
            </Link>
            <Link to="/orders" className="btn-outline">
              My Orders
            </Link>
            <Link to="/products" className="btn-outline">
              Continue Shopping
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
