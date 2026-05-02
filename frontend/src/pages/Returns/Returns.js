import { Link } from 'react-router-dom';
import './Returns.css';

const Returns = () => (
  <div className="page-wrapper">
    <div className="info-page">
      <div className="info-page__header">
        <div className="container">
          <p className="section-tag">Hassle Free</p>
          <h1>Returns & Refunds</h1>
          <p>Easy returns within 7 days of delivery</p>
        </div>
      </div>
      <div className="container">
        <div className="info-page__content">

          <div className="returns-steps">
            <h2>How to Return</h2>
            <div className="returns-steps__grid">
              {[
                { step: '01', title: 'Initiate Return', desc: 'Go to My Orders and select the item you want to return within 7 days of delivery.' },
                { step: '02', title: 'Pack the Item', desc: 'Pack the item securely in its original packaging with all tags intact.' },
                { step: '03', title: 'Schedule Pickup', desc: 'Our courier partner will pick up the item from your address within 2 business days.' },
                { step: '04', title: 'Get Refund', desc: 'Refund will be processed within 5-7 business days after we receive the item.' },
              ].map(s => (
                <div key={s.step} className="return-step">
                  <span className="return-step__num">{s.step}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="policy-section">
            <h2>Return Conditions</h2>
            <ul className="policy-list">
              <li>Items must be returned within 7 days of delivery</li>
              <li>Items must be unused, unwashed and in original condition</li>
              <li>All original tags must be attached</li>
              <li>Original packaging must be intact</li>
              <li>Items marked as "Final Sale" cannot be returned</li>
            </ul>
          </div>

          <div className="policy-section">
            <h2>Refund Timeline</h2>
            <ul className="policy-list">
              <li>Credit/Debit Card: 5-7 business days</li>
              <li>UPI/Net Banking: 3-5 business days</li>
              <li>Store Credit: Instant</li>
            </ul>
          </div>

          <div className="policy-section">
            <h2>Non-Returnable Items</h2>
            <p>Innerwear, swimwear, and items marked as "Final Sale" cannot be returned for hygiene reasons.</p>
          </div>

          <div className="policy-cta">
            <p>Need help with a return?</p>
            <Link to="/contact" className="btn-primary">Contact Us</Link>
          </div>

        </div>
      </div>
    </div>
  </div>
);

export default Returns;
