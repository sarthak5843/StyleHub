import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { validateCoupon, checkFirstTimeUser, createPaymentOrder, verifyPayment, placeOrderDirect } from '../../services/api';
import './Cart.css';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);

  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Check if user is first time - show STYLEHUB20 hint
  useEffect(() => {
    if (user) {
      checkFirstTimeUser()
        .then(({ data }) => setIsFirstTime(data.isFirstTimeUser))
        .catch(() => {});
    }
  }, [user]);

  const discountAmount = appliedCoupon
    ? (cartTotal * appliedCoupon.discountPercent) / 100
    : 0;

  const finalTotal = cartTotal - discountAmount;

  const handleApplyCoupon = async () => {
    if (!user) { toast.error('Please login to apply coupon'); return; }
    if (!couponCode.trim()) { toast.error('Enter a coupon code'); return; }
    setCouponLoading(true);
    try {
      const { data } = await validateCoupon(couponCode.trim());
      if (data.valid) {
        setAppliedCoupon(data);
        toast.success(data.message);
      } else {
        toast.error(data.message);
        setAppliedCoupon(null);
      }
    } catch {
      toast.error('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    toast.info('Coupon removed');
  };

  const handleCheckout = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }
    setCheckoutLoading(true);
    try {
      // Step 1: Create Razorpay order on backend
      const { data: razorpayData } = await createPaymentOrder(finalTotal);

      // Step 2: Open Razorpay payment popup
      const options = {
        key:         razorpayData.keyId,
        amount:      razorpayData.amount,
        currency:    razorpayData.currency,
        name:        'StyleHub',
        description: 'Fashion Order',
        order_id:    razorpayData.razorpayOrderId,
        prefill: {
          name:  user.fullName,
          email: user.email,
        },
        theme: { color: '#0a0a0a' },

        // Step 3: On payment success - verify on backend then save order
        handler: async (response) => {
          try {
            const { data } = await verifyPayment({
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              shippingAddress:   user.address || '123 Default Street',
              couponCode:        appliedCoupon ? appliedCoupon.code : null,
              orderItems: cartItems.map((item) => ({
                productId:       item.id,
                quantity:        item.quantity,
                selectedSize:    item.selectedSize,
                priceAtPurchase: item.price,
              })),
            });
            clearCart();
            navigate('/order-success', {
              state: {
                order:     data.order,
                paymentId: data.razorpayPaymentId,
              }
            });
          } catch {
            toast.error('Payment verified but order failed. Contact support.');
          }
        },

        // Step 4: On payment failure
        modal: {
          ondismiss: () => {
            setCheckoutLoading(false);
            toast.info('Payment cancelled');
          }
        }
      };

      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        await loadRazorpayScript();
      }
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => {
        toast.error('Payment failed. Please try again.');
        setCheckoutLoading(false);
      });
      rzp.open();
    } catch {
      toast.error('Failed to initiate payment. Please try again.');
      setCheckoutLoading(false);
    }
  };

  // Dynamically load Razorpay checkout script
  const loadRazorpayScript = () => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });

  // Test mode: skip payment and place order directly
  const handleTestOrder = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }
    if (!user.address) {
      toast.error('Please add a shipping address in your profile first');
      navigate('/profile');
      return;
    }
    setCheckoutLoading(true);
    try {
      const { data } = await placeOrderDirect({
        shippingAddress: user.address || '',
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        orderItems: cartItems.map((item) => ({
          productId:       item.id,
          quantity:        item.quantity,
          selectedSize:    item.selectedSize,
          priceAtPurchase: item.price,
        })),
      });
      clearCart();
      navigate('/order-success', { state: { order: data, paymentId: null } });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (cartItems.length === 0) return (
    <div className="page-wrapper">
      <div className="container">
        <div className="cart-empty">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet</p>
          <Link to="/products" className="btn-primary">Start Shopping</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="cart-header">
          <h1>Shopping Cart</h1>
          <span>{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</span>
        </div>

        <div className="cart-layout">
          {/* Cart Items */}
          <div className="cart-items-col">
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} className="cart-item">
                  <div className="cart-item__image">
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.name} />
                      : <div className="cart-item__placeholder" />}
                  </div>
                  <div className="cart-item__info">
                    <p className="cart-item__brand">{item.brand || item.categoryName}</p>
                    <h3 className="cart-item__name">{item.name}</h3>
                    {item.selectedSize && <p className="cart-item__size">Size: {item.selectedSize}</p>}
                    <p className="cart-item__price">₹{item.price.toLocaleString()}</p>
                  </div>
                  <div className="cart-item__actions">
                    <div className="quantity-control">
                      <button onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)}>+</button>
                    </div>
                    <p className="cart-item__subtotal">₹{(item.price * item.quantity).toLocaleString()}</p>
                    <button className="cart-item__remove" onClick={() => removeFromCart(item.id, item.selectedSize)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Section */}
            <div className="coupon-section">
              <h3>Apply Coupon</h3>

              {/* First time user hint */}
              {user && isFirstTime && (
                <div className="coupon-hint">
                  🎉 First order? Use code <strong>STYLEHUB20</strong> for 20% off!
                  <button onClick={() => setCouponCode('STYLEHUB20')} className="coupon-hint__apply">
                    Apply
                  </button>
                </div>
              )}

              {appliedCoupon ? (
                <div className="coupon-applied">
                  <div className="coupon-applied__info">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    <div>
                      <p><strong>{appliedCoupon.code}</strong> applied!</p>
                      <p>{appliedCoupon.discountPercent}% discount - You save ₹{discountAmount.toLocaleString()}</p>
                    </div>
                  </div>
                  <button className="coupon-applied__remove" onClick={handleRemoveCoupon}>✕</button>
                </div>
              ) : (
                <div className="coupon-input">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                  />
                  <button onClick={handleApplyCoupon} disabled={couponLoading} className="btn-primary">
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="cart-summary">
            <h3>Order Summary</h3>

            <div className="cart-summary__rows">
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} className="cart-summary__row">
                  <span>{item.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="cart-summary__divider" />

            <div className="cart-summary__row">
              <span>Subtotal</span>
              <span>₹{cartTotal.toLocaleString()}</span>
            </div>

            {appliedCoupon && (
              <div className="cart-summary__row cart-summary__row--discount">
                <span>Discount ({appliedCoupon.discountPercent}%)</span>
                <span>- ₹{discountAmount.toLocaleString()}</span>
              </div>
            )}

            <div className="cart-summary__divider" />

            <div className="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <span>₹{finalTotal.toLocaleString()}</span>
            </div>

            <button className="btn-primary cart-checkout-btn" onClick={handleCheckout} disabled={checkoutLoading}>
              {checkoutLoading ? 'Processing...' : 'Pay Now'}
            </button>

            <button className="cart-demo-btn" onClick={handleTestOrder} disabled={checkoutLoading}>
              Place Order (Demo)
            </button>

            <Link to="/products" className="cart-continue">← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
