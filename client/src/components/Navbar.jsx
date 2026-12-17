import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MapPin, ShoppingCart, UserRound, ChevronDown, Package, Heart, LayoutDashboard, LogOut, Menu, X, Globe2 } from 'lucide-react';
import SearchBar from './SearchBar';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { user, cartCount, categories, logout, notify } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const accountRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDown = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const go = (path) => { setMenuOpen(false); setMobileOpen(false); setAccountOpen(false); navigate(path); };
  const doLogout = () => { setAccountOpen(false); logout(); navigate('/'); };

  return (
    <header className="site-header">
      {/* Top bar */}
      <div className="nav-top">
        <button type="button" className="nav-logo" onClick={() => go('/')} aria-label="ShopZone home">
          <span className="logo-mark">🛍</span>
          <span className="logo-text">shop<span>zone</span><small>.in</small></span>
        </button>

        <button type="button" className="nav-location" onClick={() => notify('Delivery location set to your area.', 'success')}>
          <MapPin size={18} />
          <span><small>Deliver to</small><strong>Your location</strong></span>
        </button>

        <div className="nav-search"><SearchBar /></div>

        <button type="button" className="nav-language" onClick={() => notify('Language set to English (INR ₹).')}>
          <Globe2 size={16} /><span>EN</span>
        </button>

        <div className="nav-account" ref={accountRef}>
          <button type="button" className="nav-account-btn" onClick={() => setAccountOpen((v) => !v)}>
            <UserRound size={19} />
            <span><small>{user ? `Hello, ${user.name.split(' ')[0]}` : 'Hello, sign in'}</small><strong>Account & Lists <ChevronDown size={11} /></strong></span>
          </button>
          {accountOpen && (
            <div className="account-dropdown">
              {!user ? (
                <>
                  <button type="button" className="dd-primary" onClick={() => go('/register')}>New customer? Create an account</button>
                  <button type="button" onClick={() => go('/login')}>Sign in</button>
                </>
              ) : (
                <>
                  <div className="dd-heading">Hi, {user.name}</div>
                  <button type="button" onClick={() => go('/profile')}>Your Profile</button>
                  <button type="button" onClick={() => go('/orders')}>Your Orders</button>
                  <button type="button" onClick={() => go('/wishlist')}>Your Wishlist</button>
                  {user.role === 'admin' && <button type="button" onClick={() => go('/admin')}><LayoutDashboard size={15} /> Admin Dashboard</button>}
                  <div className="dd-divider" />
                  <button type="button" onClick={doLogout}><LogOut size={15} /> Sign out</button>
                </>
              )}
            </div>
          )}
        </div>

        <NavLink to="/orders" className="nav-orders"><small>Returns</small><strong>& Orders</strong></NavLink>

        <button type="button" className="nav-cart" onClick={() => go('/cart')} aria-label={`Cart with ${cartCount} items`}>
          <span className="cart-icon-wrap"><ShoppingCart size={27} /><span className="cart-count">{cartCount}</span></span>
          <strong>Cart</strong>
        </button>

        <button type="button" className="nav-mobile-toggle" onClick={() => setMobileOpen((v) => !v)} aria-label="Open menu">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Category bar */}
      <div className="nav-bottom">
        <button type="button" className="nav-all" onClick={() => setMenuOpen((v) => !v)}><Menu size={17} /> All <ChevronDown size={12} /></button>
        <div className="nav-links">
          {categories.slice(0, 9).map((category) => (
            <Link key={category.id} to={`/category/${category.id}`}>{category.name}</Link>
          ))}
          <Link to="/category/all" className="nav-deals">🔥 Today's Deals</Link>
        </div>
        <button type="button" className="nav-support" onClick={() => notify('Need help? Reach us at support@shopzone.in')}>Customer Service</button>
      </div>

      {menuOpen && (
        <div className="mega-menu">
          <div className="mega-inner">
            <div className="mega-column">
              <h4>Shop by Category</h4>
              {categories.map((category) => (
                <button key={category.id} type="button" onClick={() => go(`/category/${category.id}`)}>
                  <span>{category.icon}</span> {category.name}
                </button>
              ))}
            </div>
            <div className="mega-column">
              <h4>Your Account</h4>
              <button type="button" onClick={() => go(user ? '/profile' : '/register')}>Create Account</button>
              <button type="button" onClick={() => go('/login')}>Sign In</button>
              <button type="button" onClick={() => go('/orders')}>Your Orders</button>
              <button type="button" onClick={() => go('/wishlist')}><Heart size={14} /> Wishlist</button>
            </div>
            <div className="mega-promo">
              <span className="promo-kicker">Limited time</span>
              <h3>Up to 70% off<br />on top brands</h3>
              <button type="button" onClick={() => go('/category/all')}>Shop deals →</button>
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="mobile-menu">
          <div className="mobile-search"><SearchBar compact /></div>
          {categories.map((category) => (
            <button key={category.id} type="button" onClick={() => go(`/category/${category.id}`)}>{category.icon} {category.name}</button>
          ))}
          <button type="button" onClick={() => go('/orders')}><Package size={16} /> Your Orders</button>
          <button type="button" onClick={() => go('/wishlist')}><Heart size={16} /> Wishlist</button>
        </div>
      )}
    </header>
  );
}
