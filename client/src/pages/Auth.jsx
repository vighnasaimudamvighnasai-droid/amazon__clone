import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, UserRound, Eye, EyeOff, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { login, register, user, notify } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) navigate('/profile', { replace: true }); }, [user, navigate]);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: '' })); };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (isRegister && form.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (isRegister && form.password !== form.confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      if (isRegister) {
        await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
        notify(`Welcome to ShopZone, ${form.name.split(' ')[0]}!`);
      } else {
        const signed = await login({ email: form.email.trim(), password: form.password });
        notify(`Welcome back, ${signed.name.split(' ')[0]}!`);
      }
      navigate('/', { replace: true });
    } catch (err) {
      notify(err.message, 'error');
      setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-art">
        <Link to="/" className="auth-logo">🛍 shop<span>zone</span></Link>
        <div className="auth-art-copy">
          <span className="auth-kicker"><Sparkles size={15} /> SHOP SMARTER</span>
          <h2>Everything you love, all in one place.</h2>
          <p>Millions of products, everyday low prices and delivery you can count on.</p>
          <div className="auth-perks"><span><ShoppingBag size={16} /> Great deals</span><span><ShieldCheck size={16} /> Secure checkout</span><span><Sparkles size={16} /> Personalised picks</span></div>
        </div>
        <small>© {new Date().getFullYear()} ShopZone</small>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h1>{isRegister ? 'Create your account' : 'Sign in to ShopZone'}</h1>
          <p className="auth-sub">{isRegister ? 'It takes less than a minute to get started.' : 'Enter your details to continue shopping.'}</p>
          {errors.form && <div className="form-alert">{errors.form}</div>}
          <form onSubmit={submit} noValidate>
            {isRegister && (
              <label className="field"><span>Full name</span><div className="input-icon"><UserRound size={17} /><input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Aarav Sharma" /></div>{errors.name && <small className="field-error">{errors.name}</small>}</label>
            )}
            <label className="field"><span>Email address</span><div className="input-icon"><Mail size={17} /><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" autoComplete="email" /></div>{errors.email && <small className="field-error">{errors.email}</small>}</label>
            <label className="field"><span>Password</span><div className="input-icon"><Lock size={17} /><input type={show ? 'text' : 'password'} value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="At least 6 characters" autoComplete={isRegister ? 'new-password' : 'current-password'} /><button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{errors.password && <small className="field-error">{errors.password}</small>}</label>
            {isRegister && (
              <label className="field"><span>Confirm password</span><div className="input-icon"><Lock size={17} /><input type={show ? 'text' : 'password'} value={form.confirm} onChange={(e) => set('confirm', e.target.value)} placeholder="Repeat your password" /></div>{errors.confirm && <small className="field-error">{errors.confirm}</small>}</label>
            )}
            <button type="submit" className="btn btn-orange btn-lg full" disabled={busy}>{busy ? 'Please wait…' : (isRegister ? 'Create account' : 'Sign in')}</button>
          </form>
          <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to ShopZone?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
          <div className="demo-accounts">
            <strong>Demo accounts</strong>
            <button type="button" onClick={() => { setForm({ ...form, email: 'user@shop.com', password: 'user123' }); }}>User: user@shop.com / user123</button>
            <button type="button" onClick={() => { setForm({ ...form, email: 'admin@shop.com', password: 'admin123' }); }}>Admin: admin@shop.com / admin123</button>
            <small>Click to fill credentials, then sign in.</small>
          </div>
        </div>
      </div>
    </div>
  );
}
