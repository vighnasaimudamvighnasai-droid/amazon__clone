import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Timer, Flame, Sparkles, BadgeCheck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

const slides = [
  {
    kicker: "TODAY'S TOP DEAL",
    title: 'Big brands. Bigger savings.',
    text: 'Up to 70% off on the tech you love — limited stock, endless possibilities.',
    cta: 'Shop Electronics', to: '/category/electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    bg: '#0f2c4d'
  },
  {
    kicker: 'NEW SEASON DROP',
    title: 'Refresh your wardrobe',
    text: 'Trending fits for men and women, starting at ₹299. Style that speaks for you.',
    cta: 'Explore Fashion', to: '/category/fashion',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    bg: '#4a2345'
  },
  {
    kicker: 'POWER TO CREATE',
    title: 'Laptops built for everything',
    text: 'Work, create and game on machines that keep up with your biggest ideas.',
    cta: 'Shop Laptops', to: '/category/laptops',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    bg: '#1c3f3a'
  }
];

function useCountdown() {
  const [left, setLeft] = useState(8 * 3600 + 42 * 60 + 15);
  useEffect(() => {
    const timer = setInterval(() => setLeft((v) => (v > 0 ? v - 1 : 8 * 3600)), 1000);
    return () => clearInterval(timer);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
}

function Section({ icon, eyebrow, title, subtitle, products, to, navigate, tone }) {
  if (!products.length) return null;
  return (
    <section className="home-section">
      <div className="section-heading">
        <div>
          <span className={`section-eyebrow ${tone || ''}`}>{icon} {eyebrow}</span>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" className="text-link" onClick={() => navigate(to)}>View all <ArrowRight size={16} /></button>
      </div>
      <div className="product-rail">
        {products.map((product) => <ProductCard key={product.id} product={product} compact />)}
      </div>
    </section>
  );
}

export default function Home() {
  const { categories } = useStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);
  const countdown = useCountdown();

  useEffect(() => {
    let alive = true;
    endpoints.products({}).then(({ data }) => {
      if (alive) { setProducts(data.products || []); setLoading(false); }
    }).catch(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % slides.length), 5500);
    return () => clearInterval(timer);
  }, []);

  const deals = useMemo(() => products.filter((p) => p.deal || p.discount >= 15).slice(0, 8), [products]);
  const trending = useMemo(() => products.filter((p) => p.trending).slice(0, 8), [products]);
  const best = useMemo(() => products.filter((p) => p.bestSeller).slice(0, 8), [products]);
  const current = slides[slide];

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero" style={{ background: current.bg }}>
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-kicker">{current.kicker}</span>
            <h1>{current.title}</h1>
            <p>{current.text}</p>
            <button type="button" className="btn btn-orange btn-lg" onClick={() => navigate(current.to)}>{current.cta} <ArrowRight size={18} /></button>
          </div>
          <div className="hero-image"><img src={current.image} alt="Featured product" /></div>
        </div>
        <button type="button" className="hero-arrow hero-prev" onClick={() => setSlide((s) => (s - 1 + slides.length) % slides.length)} aria-label="Previous slide"><ChevronLeft size={24} /></button>
        <button type="button" className="hero-arrow hero-next" onClick={() => setSlide((s) => (s + 1) % slides.length)} aria-label="Next slide"><ChevronRight size={24} /></button>
        <div className="hero-dots">
          {slides.map((_, i) => <button key={i} type="button" className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} aria-label={`Go to slide ${i + 1}`} />)}
        </div>
      </section>

      {/* Categories */}
      <section className="home-section category-section">
        <div className="section-heading">
          <div><span className="section-eyebrow">🛍️ EXPLORE</span><h2>Shop by category</h2><p>Something for every need, all in one place.</p></div>
          <button type="button" className="text-link" onClick={() => navigate('/category/all')}>All categories <ArrowRight size={16} /></button>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button key={category.id} type="button" className="category-tile" onClick={() => navigate(`/category/${category.id}`)} style={{ background: category.color }}>
              <span className="category-emoji">{category.icon}</span>
              <strong>{category.name}</strong>
              <small>{category.description}</small>
              <span className="tile-arrow">→</span>
            </button>
          ))}
        </div>
      </section>

      {/* Deals */}
      <section className="deals-wrap">
        <div className="deals-head">
          <div><span className="deals-kicker"><Flame size={16} /> LIMITED TIME</span><h2>Today's Deals</h2></div>
          <div className="countdown"><Timer size={17} /> Ends in <strong>{countdown}</strong></div>
        </div>
        {loading ? <div className="rail-skeleton">Loading amazing deals…</div> : <div className="product-rail">{deals.map((p) => <ProductCard key={p.id} product={p} compact />)}</div>}
      </section>

      {/* Promo banners */}
      <section className="banner-row">
        <button type="button" className="promo-banner banner-1" onClick={() => navigate('/category/mobiles')}>
          <span>Upgrade your phone</span><strong>Save up to ₹30,000</strong><small>On selected flagship mobiles</small><em>Shop now →</em>
        </button>
        <button type="button" className="promo-banner banner-2" onClick={() => navigate('/category/home-appliances')}>
          <span>Home makeover</span><strong>From ₹2,499</strong><small>Smart appliances for every home</small><em>Shop now →</em>
        </button>
        <button type="button" className="promo-banner banner-3" onClick={() => navigate('/category/gaming')}>
          <span>Level up your game</span><strong>Gear up to win</strong><small>Controllers, headsets & more</small><em>Shop now →</em>
        </button>
      </section>

      <Section icon="🔥" eyebrow="MOST LOVED" title="Trending right now" subtitle="What shoppers are adding to their carts today" products={trending} to="/category/all" navigate={navigate} tone="trending" />
      <Section icon={<BadgeCheck size={15} />} eyebrow="CUSTOMER FAVOURITES" title="Best-selling products" subtitle="Trusted by thousands of happy shoppers" products={best} to="/category/all" navigate={navigate} tone="best" />

      <section className="value-strip">
        <div><Sparkles size={20} /><strong>Curated for you</strong><small>Thousands of quality products</small></div>
        <div><BadgeCheck size={20} /><strong>Genuine brands</strong><small>100% authentic guarantee</small></div>
        <div><Timer size={20} /><strong>Fast delivery</strong><small>At your doorstep in days</small></div>
        <Link to="/register"><strong>Join ShopZone</strong><small>Create your free account →</small></Link>
      </section>
    </div>
  );
}
