import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getProducts, getCategories, createProduct, updateProduct, deleteProduct,
  createCategory, deleteCategory, getAllOrders, updateOrderStatus,
  getAllCoupons, createCoupon, deleteCoupon, toggleCoupon
} from '../../services/api';
import { toast } from 'react-toastify';
import './Admin.css';

const TABS = ['Products', 'Categories', 'Orders', 'Coupons'];

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('Products');

  // Products state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState({
    code: '', description: '', discountPercent: '', firstTimeOnly: false, expiryDate: ''
  });
  const [countdowns, setCountdowns] = useState({});
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '', stock: '',
    imageUrl: '', brand: '', sizes: '', categoryId: ''
  });

  // Category state
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });

  useEffect(() => {
    if (!user || user.role !== 'ROLE_ADMIN') { navigate('/'); return; }
    loadAll();
  }, [user, navigate]);

  const loadAll = () => {
    getProducts().then(({ data }) => setProducts(data)).catch(() => {});
    getCategories().then(({ data }) => setCategories(data)).catch(() => {});
    getAllOrders().then(({ data }) => setOrders(data)).catch(() => {});
    getAllCoupons().then(({ data }) => setCoupons(data)).catch(() => {});
  };

  // ── Product handlers ──
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ name: '', description: '', price: '', stock: '', imageUrl: '', brand: '', sizes: '', categoryId: '' });
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name, description: p.description || '', price: p.price,
      stock: p.stock, imageUrl: p.imageUrl || '', brand: p.brand || '',
      sizes: p.sizes || '', categoryId: p.categoryId
    });
    setShowProductForm(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productForm);
        toast.success('Product updated!');
      } else {
        await createProduct(productForm);
        toast.success('Product created!');
      }
      setShowProductForm(false);
      getProducts().then(({ data }) => setProducts(data));
    } catch {
      toast.error('Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
      setProducts(products.filter(p => p.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  // ── Category handlers ──
  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await createCategory(categoryForm);
      toast.success('Category created!');
      setCategoryForm({ name: '', description: '' });
      getCategories().then(({ data }) => setCategories(data));
    } catch {
      toast.error('Failed to create category');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await deleteCategory(id);
      toast.success('Category deleted');
      setCategories(categories.filter(c => c.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  // ── Coupon handlers ──
  // Parse LocalDateTime string ("2025-07-10T13:16:00") as LOCAL time, not UTC
  const parseLocalDateTime = (str) => {
    if (!str) return null;
    // Replace the T separator and parse as local
    const [date, time] = str.split('T');
    const [y, mo, d] = date.split('-').map(Number);
    const [h, mi, s = 0] = time.split(':').map(Number);
    return new Date(y, mo - 1, d, h, mi, s).getTime();
  };

  const formatCountdown = (diff) => {
    if (diff <= 0) return 'Expired';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (d > 0) return `${d}d ${h}h ${m}m ${s}s`;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  useEffect(() => {
    if (tab !== 'Coupons') return;
    const tick = () => {
      const now = Date.now();
      const next = {};
      coupons.forEach(c => {
        if (!c.expiryDate) return;
        const expiry = parseLocalDateTime(c.expiryDate);
        next[c.id] = formatCountdown(expiry - now);
      });
      setCountdowns(next);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [coupons, tab]);

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    try {
      await createCoupon({
        ...couponForm,
        discountPercent: Number(couponForm.discountPercent),
        expiryDate: couponForm.expiryDate || null,
      });
      toast.success('Coupon created!');
      setCouponForm({ code: '', description: '', discountPercent: '', firstTimeOnly: false, expiryDate: '' });
      getAllCoupons().then(({ data }) => setCoupons(data));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create coupon');
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      toast.success('Coupon deleted');
      setCoupons(coupons.filter(c => c.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleToggleCoupon = async (id) => {
    try {
      await toggleCoupon(id);
      setCoupons(coupons.map(c => c.id === id ? { ...c, active: !c.active } : c));
      toast.success('Coupon status updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  // ── Order handlers ──
  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      toast.success('Order status updated!');
      setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const statusColors = {
    PENDING: '#f59e0b', CONFIRMED: '#2e7d32',
    SHIPPED: '#1565c0', DELIVERED: '#1b5e20', CANCELLED: '#c62828'
  };

  return (
    <div className="page-wrapper">
      <div className="admin">
        <div className="admin__header">
          <div className="container">
            <h1>Admin Panel</h1>
            <p>Manage your store</p>
          </div>
        </div>

        <div className="container">
          {/* Tabs */}
          <div className="admin__tabs">
            {TABS.map(t => (
              <button key={t} className={`admin__tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t}
                <span>
                  {t === 'Products' ? products.length : t === 'Categories' ? categories.length : t === 'Orders' ? orders.length : coupons.length}
                </span>
              </button>
            ))}
          </div>

          {/* ── Products Tab ── */}
          {tab === 'Products' && (
            <div className="admin__section">
              <div className="admin__section-header">
                <h2>Products</h2>
                <button className="btn-primary" onClick={openAddProduct}>+ Add Product</button>
              </div>

              {/* Product Form Modal */}
              {showProductForm && (
                <div className="admin-modal">
                  <div className="admin-modal__box">
                    <div className="admin-modal__header">
                      <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                      <button onClick={() => setShowProductForm(false)}>✕</button>
                    </div>
                    <form onSubmit={handleProductSubmit} className="admin-form">
                      <div className="admin-form__grid">
                        <div className="input-group">
                          <label>Product Name *</label>
                          <input value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} required placeholder="e.g. Classic White Shirt" />
                        </div>
                        <div className="input-group">
                          <label>Brand</label>
                          <input value={productForm.brand} onChange={e => setProductForm({ ...productForm, brand: e.target.value })} placeholder="e.g. StyleHub" />
                        </div>
                        <div className="input-group">
                          <label>Price (₹) *</label>
                          <input type="number" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} required placeholder="999" />
                        </div>
                        <div className="input-group">
                          <label>Stock *</label>
                          <input type="number" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} required placeholder="50" />
                        </div>
                        <div className="input-group">
                          <label>Category *</label>
                          <select value={productForm.categoryId} onChange={e => setProductForm({ ...productForm, categoryId: e.target.value })} required>
                            <option value="">Select category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div className="input-group">
                          <label>Sizes (comma separated)</label>
                          <input value={productForm.sizes} onChange={e => setProductForm({ ...productForm, sizes: e.target.value })} placeholder="S,M,L,XL" />
                        </div>
                        <div className="input-group admin-form__full">
                          <label>Image URL</label>
                          <input value={productForm.imageUrl} onChange={e => setProductForm({ ...productForm, imageUrl: e.target.value })} placeholder="https://images.unsplash.com/..." />
                        </div>
                        <div className="input-group admin-form__full">
                          <label>Description</label>
                          <textarea rows={3} value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} placeholder="Product description..." />
                        </div>
                      </div>
                      <div className="admin-form__actions">
                        <button type="button" className="btn-outline" onClick={() => setShowProductForm(false)}>Cancel</button>
                        <button type="submit" className="btn-primary">{editingProduct ? 'Update' : 'Create'} Product</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Products Table */}
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th><th>Name</th><th>Category</th>
                      <th>Price</th><th>Stock</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td>
                          {p.imageUrl
                            ? <img src={p.imageUrl} alt={p.name} className="admin-table__img" />
                            : <div className="admin-table__no-img" />}
                        </td>
                        <td><strong>{p.name}</strong><br /><small>{p.brand}</small></td>
                        <td>{p.categoryName}</td>
                        <td>₹{p.price.toLocaleString()}</td>
                        <td>
                          <span className={`stock-badge ${p.stock < 10 ? 'low' : ''}`}>{p.stock}</span>
                        </td>
                        <td>
                          <div className="admin-table__actions">
                            <button className="edit-btn" onClick={() => openEditProduct(p)}>Edit</button>
                            <button className="delete-btn" onClick={() => handleDeleteProduct(p.id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Categories Tab ── */}
          {tab === 'Categories' && (
            <div className="admin__section">
              <div className="admin__section-header">
                <h2>Categories</h2>
              </div>
              <div className="admin-cat-layout">
                <form onSubmit={handleAddCategory} className="admin-cat-form">
                  <h3>Add New Category</h3>
                  <div className="input-group">
                    <label>Name *</label>
                    <input value={categoryForm.name} onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })} required placeholder="e.g. Women" />
                  </div>
                  <div className="input-group">
                    <label>Description</label>
                    <input value={categoryForm.description} onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })} placeholder="e.g. Women's clothing" />
                  </div>
                  <button type="submit" className="btn-primary">Add Category</button>
                </form>

                <div className="admin-cat-list">
                  {categories.map(c => (
                    <div key={c.id} className="admin-cat-item">
                      <div>
                        <p className="admin-cat-item__name">{c.name}</p>
                        <p className="admin-cat-item__desc">{c.description}</p>
                      </div>
                      <button className="delete-btn" onClick={() => handleDeleteCategory(c.id)}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Orders Tab ── */}
          {tab === 'Orders' && (
            <div className="admin__section">
              <div className="admin__section-header">
                <h2>All Orders</h2>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th><th>Date</th><th>Items</th>
                      <th>Total</th><th>Status</th><th>Update Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td><strong>#{o.id}</strong></td>
                        <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                        <td>{o.orderItems.map(i => `${i.productName} ×${i.quantity}`).join(', ')}</td>
                        <td><strong>₹{o.totalAmount.toLocaleString()}</strong></td>
                        <td>
                          <span className="order-status-badge" style={{ color: statusColors[o.status] }}>
                            {o.status}
                          </span>
                        </td>
                        <td>
                          <select
                            value={o.status}
                            onChange={e => handleStatusChange(o.id, e.target.value)}
                            className="status-select"
                          >
                            {['PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED'].map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {/* ── Coupons Tab ── */}
          {tab === 'Coupons' && (
            <div className="admin__section">
              <div className="admin__section-header">
                <h2>Coupons</h2>
              </div>
              <div className="admin-cat-layout">
                <form onSubmit={handleAddCoupon} className="admin-cat-form">
                  <h3>Create Coupon</h3>
                  <div className="input-group">
                    <label>Coupon Code *</label>
                    <input value={couponForm.code} onChange={e => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} required placeholder="e.g. SAVE10" />
                  </div>
                  <div className="input-group">
                    <label>Description</label>
                    <input value={couponForm.description} onChange={e => setCouponForm({ ...couponForm, description: e.target.value })} placeholder="e.g. 10% off on all orders" />
                  </div>
                  <div className="input-group">
                    <label>Discount % *</label>
                    <input type="number" min="1" max="100" value={couponForm.discountPercent} onChange={e => setCouponForm({ ...couponForm, discountPercent: e.target.value })} required placeholder="e.g. 10" />
                  </div>
                  <div className="input-group">
                    <label>Expiry Date & Time (optional)</label>
                    <input type="datetime-local" value={couponForm.expiryDate} onChange={e => setCouponForm({ ...couponForm, expiryDate: e.target.value })} />
                  </div>
                  <div className="admin-coupon-check">
                    <input type="checkbox" id="firstTimeOnly" checked={couponForm.firstTimeOnly} onChange={e => setCouponForm({ ...couponForm, firstTimeOnly: e.target.checked })} />
                    <label htmlFor="firstTimeOnly">First-time users only</label>
                  </div>
                  <button type="submit" className="btn-primary">Create Coupon</button>
                </form>

                <div className="admin-cat-list">
                  {coupons.map(c => (
                    <div key={c.id} className="admin-coupon-item">
                      <div className="admin-coupon-item__info">
                        <div className="admin-coupon-item__top">
                          <span className="admin-coupon-item__code">{c.code}</span>
                          <span className={`admin-coupon-item__status ${c.active ? 'active' : 'inactive'}`}>
                            {c.active ? 'Active' : 'Inactive'}
                          </span>
                          {c.firstTimeOnly && <span className="admin-coupon-item__tag">First-time only</span>}
                        </div>
                        <p className="admin-coupon-item__desc">{c.description || `${c.discountPercent}% discount`}</p>
                        <p className="admin-coupon-item__meta">
                          {c.discountPercent}% off
                          {c.expiryDate
                            ? ` · Expires ${new Date(c.expiryDate + 'Z').toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }).replace(/:\d{2}\s/, ' ')}`
                            : ' · No expiry'}
                        </p>
                        {c.expiryDate && (
                          <p className={`admin-coupon-item__countdown ${countdowns[c.id] === 'Expired' ? 'expired' : ''}`}>
                            ⏱ {countdowns[c.id] || '...'}
                          </p>
                        )}
                      </div>
                      <div className="admin-table__actions">
                        <button className="edit-btn" onClick={() => handleToggleCoupon(c.id)}>
                          {c.active ? 'Disable' : 'Enable'}
                        </button>
                        <button className="delete-btn" onClick={() => handleDeleteCoupon(c.id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                  {coupons.length === 0 && (
                    <p style={{ color: 'var(--gray-400)', fontSize: '14px', padding: '20px 0' }}>No coupons created yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Admin;
