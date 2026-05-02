import './Shipping.css';

const Shipping = () => (
  <div className="page-wrapper">
    <div className="info-page">
      <div className="info-page__header">
        <div className="container">
          <p className="section-tag">Delivery Info</p>
          <h1>Shipping Policy</h1>
          <p>Everything you need to know about our shipping and delivery</p>
        </div>
      </div>
      <div className="container">
        <div className="info-page__content">

          <div className="policy-grid">
            {[
              { icon: '🚚', title: 'Standard Delivery', time: '5-7 Business Days', price: '₹99', desc: 'Available for all orders across India.' },
              { icon: '⚡', title: 'Express Delivery', time: '2-3 Business Days', price: '₹199', desc: 'Available in metro cities.' },
              { icon: '🎁', title: 'Free Shipping', time: '5-7 Business Days', price: 'FREE', desc: 'On all orders above ₹999.' },
            ].map(p => (
              <div key={p.title} className="policy-card">
                <span className="policy-card__icon">{p.icon}</span>
                <h3>{p.title}</h3>
                <p className="policy-card__time">{p.time}</p>
                <p className="policy-card__price">{p.price}</p>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>

          <div className="policy-section">
            <h2>Order Processing</h2>
            <p>Orders are processed within 1-2 business days after payment confirmation. You will receive an email with tracking details once your order is shipped.</p>
          </div>

          <div className="policy-section">
            <h2>Tracking Your Order</h2>
            <p>Once your order is shipped, you'll receive a tracking number via email. You can use this to track your package on our courier partner's website.</p>
          </div>

          <div className="policy-section">
            <h2>Delivery Areas</h2>
            <p>We currently deliver to all major cities and towns across India. For remote areas, delivery may take an additional 2-3 business days.</p>
          </div>

          <div className="policy-section">
            <h2>Failed Delivery</h2>
            <p>If delivery fails due to incorrect address or unavailability, our courier will attempt delivery 2 more times. After that, the package will be returned to us and a refund will be processed.</p>
          </div>

        </div>
      </div>
    </div>
  </div>
);

export default Shipping;
