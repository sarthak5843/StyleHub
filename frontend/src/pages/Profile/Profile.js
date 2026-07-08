import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { getProfile, updateProfile } from '../../services/api';
import './Profile.css';

const Profile = () => {
  const { user, loginUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ fullName: '', email: '', phone: '', address: '', role: '', createdAt: '' });
  const [form, setForm] = useState({ fullName: '', phone: '', address: '' });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    getProfile()
      .then(({ data }) => {
        setProfile(data);
        setForm({ fullName: data.fullName, phone: data.phone, address: data.address });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProfile(form);
      setProfile(prev => ({ ...prev, ...data }));
      loginUser({ ...user, fullName: data.fullName, address: data.address });
      setEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="page-wrapper">
      <div className="container">
        <div className="profile-skeleton" />
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="profile-page">

          {/* Left — Info card */}
          <div className="profile-card">
            <div className="profile-avatar">
              {profile.fullName.charAt(0).toUpperCase()}
            </div>
            <h2 className="profile-name">{profile.fullName}</h2>
            <p className="profile-email">{profile.email}</p>
            <span className="profile-role">
              {profile.role === 'ROLE_ADMIN' ? 'Admin' : 'Customer'}
            </span>
            <p className="profile-since">
              Member since {new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </p>

            <div className="profile-links">
              <Link to="/orders" className="profile-link">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                  <rect x="9" y="3" width="6" height="4" rx="1"/>
                </svg>
                My Orders
              </Link>
              <Link to="/cart" className="profile-link">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
                My Cart
              </Link>
            </div>
          </div>

          {/* Right — Edit form */}
          <div className="profile-details">
            <div className="profile-details__header">
              <h3>Personal Information</h3>
              {!editing && (
                <button className="btn-outline profile-edit-btn" onClick={() => setEditing(true)}>
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="profile-form">
                <div className="input-group">
                  <label>Full Name</label>
                  <input
                    value={form.fullName}
                    onChange={e => setForm({ ...form, fullName: e.target.value })}
                    required
                    placeholder="Your full name"
                  />
                </div>
                <div className="input-group">
                  <label>Email</label>
                  <input value={profile.email} disabled className="profile-form__disabled" />
                  <small>Email cannot be changed</small>
                </div>
                <div className="input-group">
                  <label>Phone Number</label>
                  <input
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="Your phone number"
                  />
                </div>
                <div className="input-group">
                  <label>Shipping Address</label>
                  <textarea
                    rows={3}
                    value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                    placeholder="Your default shipping address"
                  />
                  <small>This address will be used automatically when placing orders</small>
                </div>
                <div className="profile-form__actions">
                  <button type="button" className="btn-outline" onClick={() => { setEditing(false); setForm({ fullName: profile.fullName, phone: profile.phone, address: profile.address }); }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-info">
                <div className="profile-info__row">
                  <span className="profile-info__label">Full Name</span>
                  <span className="profile-info__value">{profile.fullName}</span>
                </div>
                <div className="profile-info__row">
                  <span className="profile-info__label">Email</span>
                  <span className="profile-info__value">{profile.email}</span>
                </div>
                <div className="profile-info__row">
                  <span className="profile-info__label">Phone</span>
                  <span className="profile-info__value">{profile.phone || <em className="profile-info__empty">Not added</em>}</span>
                </div>
                <div className="profile-info__row">
                  <span className="profile-info__label">Shipping Address</span>
                  <span className="profile-info__value">{profile.address || <em className="profile-info__empty">Not added</em>}</span>
                </div>
                <div className="profile-info__row">
                  <span className="profile-info__label">Account Type</span>
                  <span className="profile-info__value">{profile.role === 'ROLE_ADMIN' ? 'Admin' : 'Customer'}</span>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
