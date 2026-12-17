import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserRound, Package, Heart, LayoutDashboard, Save, Mail, ShoppingBag, MapPin, CalendarDays } from 'lucide-react';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function Profile() {
  const { user, ready, refreshUser, notify, wishlist, cart } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '' });
  }, [user]);

  if (!ready) return <div className="container page-empty">Loading…</div>;
  if (!user) return (
    <div className="container empty-state page-empty"><UserRound size={48} /><h2>Sign in to view your profile</h2><p>Manage your details, orders and wishlist in one place.</p><Link className="btn btn-orange" to="/login">Sign in</Link></div>
  );

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return notify('Please enter a valid name.', 'error');
    setBusy(true);
    try {
      await endpoints.updateProfile(form);
      await refreshUser();
      notify('Profile updated successfully.');
    } catch (err) {
      notify(err.message, 'error');
    } finally { setBusy(false); }
  };

  return (
    <div className="container profile-page">
      <div className="page-title-row"><h1>Your Profile</h1><span className="profile-role">{user.role === 'admin' ? '👑 Admin account' : '🛍️ ShopZone member'}</span></div>
      <div className="profile-layout">
        <aside className="profile-side">
          <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <h3>{user.name}</h3>
          <p><Mail size={13} /> {user.email}</p>
          <p><CalendarDays size={13} /> Joined {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
          <nav>
            <Link to="/orders"><Package size={16} /> Your Orders</Link>
            <Link to="/wishlist"><Heart size={16} /> Wishlist <span>{wishlist.length}</span></Link>
            <Link to="/cart"><ShoppingBag size={16} /> Cart <span>{cart.length}</span></Link>
            {user.role === 'admin' && <Link to="/admin"><LayoutDashboard size={16} /> Admin Dashboard</Link>}
          </nav>
        </aside>
        <div className="profile-main">
          <form className="check-card profile-form" onSubmit={save}>
            <h2><UserRound size={19} /> Personal Information</h2>
            <div className="form-grid">
              <label className="field span-2"><span>Full name</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="field span-2"><span>Email address <small>(cannot be changed)</small></span><input value={user.email} disabled /></label>
              <label className="field span-2"><span>Phone number</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" /></label>
              <label className="field span-2"><span><MapPin size={14} /> Default delivery address</span><textarea rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House no., street, city, PIN" /></label>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}><Save size={16} /> {busy ? 'Saving…' : 'Save changes'}</button>
          </form>
          <div className="profile-stats">
            <div><strong>{wishlist.length}</strong><span>Wishlist items</span></div>
            <div><strong>{cart.length}</strong><span>Cart items</span></div>
            <div><strong>{user.role === 'admin' ? 'Full' : 'Standard'}</strong><span>Access level</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
