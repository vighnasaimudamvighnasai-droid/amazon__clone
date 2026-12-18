import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { categories, notify } = useStore();
  const [email, setEmail] = useState('');
  const subscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return notify('Please enter a valid email address.', 'error');
    notify(`Thanks! We'll send deals to ${email}.`);
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <button type="button" onClick={() => notify('ShopZone promises secure payments and easy returns.')}>
          <Truck size={22} /><span><strong>Fast Delivery</strong><small>At your doorstep</small></span>
        </button>
        <button type="button" onClick={() => notify('All transactions are encrypted and secure.')}>
          <ShieldCheck size={22} /><span><strong>Secure Shopping</strong><small>100% protected</small></span>
        </button>
        <button type="button" onClick={() => notify('Return most items within 30 days.')}>
          <CreditCard size={22} /><span><strong>Easy Returns</strong><small>30-day policy</small></span>
        </button>
      </div>

      <div className="footer-main">
        <div className="footer-col brand-col">
          <Link to="/" className="footer-logo">🛍 shop<span>zone</span></Link>
          <p>Discover great products at everyday low prices. Shop with confidence, delivered with care.</p>
          <div className="socials">
            <button type="button" onClick={() => notify('Follow ShopZone on Facebook')} aria-label="Facebook"><Facebook size={18} /></button>
            <button type="button" onClick={() => notify('Follow ShopZone on Instagram')} aria-label="Instagram"><Instagram size={18} /></button>
            <button type="button" onClick={() => notify('Follow ShopZone on Twitter')} aria-label="Twitter"><Twitter size={18} /></button>
            <button type="button" onClick={() => notify('Subscribe to ShopZone on YouTube')} aria-label="YouTube"><Youtube size={18} /></button>
          </div>
        </div>
        <div className="footer-col">
          <h4>Shop</h4>
          {categories.slice(0, 6).map((c) => <Link key={c.id} to={`/category/${c.id}`}>{c.name}</Link>)}
        </div>
        <div className="footer-col">
          <h4>Your Account</h4>
          <Link to="/profile">Your Profile</Link>
          <Link to="/orders">Your Orders</Link>
          <Link to="/wishlist">Your Wishlist</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/login">Sign In / Register</Link>
        </div>
        <div className="footer-col">
          <h4>Stay in the loop</h4>
          <p>Be the first to know about new deals and launches.</p>
          <form className="newsletter" onSubmit={subscribe}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email for newsletter" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ShopZone. Built as a demo e-commerce experience.</span>
        <span className="footer-legal">
          <button type="button" onClick={() => notify('Terms of service: demo use only.')}>Terms</button>
          <button type="button" onClick={() => notify('Privacy: your data stays on this device / your Supabase project.')}>Privacy</button>
          <button type="button" onClick={() => notify('Contact: support@shopzone.in')}>Contact Us</button>
        </span>
      </div>
    </footer>
  );
}
