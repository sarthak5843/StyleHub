import { useState } from 'react';
import { toast } from 'react-toastify';
import './Contact.css';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate sending
    setTimeout(() => {
      toast.success('Message sent! We\'ll get back to you within 24 hours.');
      setForm({ name: '', email: '', subject: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="page-wrapper">
      <div className="info-page">
        <div className="info-page__header">
          <div className="container">
            <p className="section-tag">Get In Touch</p>
            <h1>Contact Us</h1>
            <p>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
          </div>
        </div>

        <div className="container">
          <div className="contact-layout">

            {/* Contact Info */}
            <div className="contact-info">
              <h2>We're here to help</h2>
              <p>Have a question about your order, a product, or just want to say hello? Reach out to us through any of the channels below.</p>

              <div className="contact-cards">
                {[
                  { icon: '📧', title: 'Email Us', value: 'support@stylehub.com', sub: 'We reply within 24 hours' },
                  { icon: '📞', title: 'Call Us', value: '+91 98765 43210', sub: 'Mon-Sat, 9am - 6pm IST' },
                  { icon: '📍', title: 'Visit Us', value: 'StyleHub HQ, Mumbai', sub: 'Maharashtra, India 400001' },
                ].map(c => (
                  <div key={c.title} className="contact-card">
                    <span className="contact-card__icon">{c.icon}</span>
                    <div>
                      <h4>{c.title}</h4>
                      <p>{c.value}</p>
                      <small>{c.sub}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <form onSubmit={handleSubmit} className="contact-form">
              <h2>Send a Message</h2>
              <div className="contact-form__grid">
                <div className="input-group">
                  <label>Your Name</label>
                  <input type="text" placeholder="John Doe" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="input-group">
                  <label>Email Address</label>
                  <input type="email" placeholder="you@example.com" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="input-group contact-form__full">
                  <label>Subject</label>
                  <input type="text" placeholder="How can we help?" value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })} required />
                </div>
                <div className="input-group contact-form__full">
                  <label>Message</label>
                  <textarea rows={5} placeholder="Write your message here..." value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })} required />
                </div>
              </div>
              <button type="submit" className="btn-primary contact-submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
