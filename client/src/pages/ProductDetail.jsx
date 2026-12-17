import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ShoppingCart, Zap, Heart, Truck, ShieldCheck, RotateCcw, ChevronRight, Star, MessageSquare, Check, Minus, Plus } from 'lucide-react';
import Rating from '../components/Rating';
import ProductCard from '../components/ProductCard';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, user, notify, cart } = useStore();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true); setError(''); setQty(1); setActiveImage(0);
    (async () => {
      try {
        const { data } = await endpoints.product(id);
        if (!alive) return;
        setProduct(data.product);
        setActiveImage(0);
        const [revRes, relRes] = await Promise.all([
          endpoints.reviews(data.product.id),
          endpoints.products({ category: data.product.categoryId })
        ]);
        if (!alive) return;
        setReviews(revRes.data.reviews || []);
        setRelated((relRes.data.products || []).filter((p) => p.id !== data.product.id).slice(0, 5));
      } catch (err) {
        if (alive) setError(err.message);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id, user]);

  if (loading) return <div className="container detail-loading"><div className="detail-skeleton" /><div className="detail-skeleton lines" /></div>;
  if (error || !product) return (
    <div className="container empty-state page-empty"><h2>Product unavailable</h2><p>{error || 'We could not find this product.'}</p><Link className="btn btn-primary" to="/category/all">Browse all products</Link></div>
  );

  const images = product.images?.length ? product.images : [product.image];
  const wished = isWishlisted(product.id);
  const inCart = cart.some((i) => i.productId === product.id);
  const maxQty = Math.min(product.stock || 1, 10);
  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return notify('Please sign in to write a review.', 'error');
    if (comment.trim().length < 5) return notify('Please write at least 5 characters.', 'error');
    setReviewBusy(true);
    try {
      const { data } = await endpoints.addReview(product.id, { rating, title, comment });
      setReviews((list) => [data.review, ...list]);
      setComment(''); setTitle(''); setRating(5);
      const fresh = await endpoints.product(product.id);
      setProduct(fresh.data.product);
      notify('Thanks for sharing your review!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="container detail-page">
      <nav className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /><Link to={`/category/${product.categoryId}`}>{product.category}</Link><ChevronRight size={13} /><span>{product.name}</span></nav>

      <div className="detail-main">
        {/* Gallery */}
        <div className="detail-gallery">
          <div className="thumbs">
            {images.map((src, i) => (
              <button key={i} type="button" className={i === activeImage ? 'active' : ''} onClick={() => setActiveImage(i)} aria-label={`View image ${i + 1}`}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
          <div className="main-image">
            <img src={images[activeImage]} alt={product.name} />
            {product.discount > 0 && <span className="big-discount">-{product.discount}% OFF</span>}
            <button type="button" className={`detail-wish ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(product)} title="Add to wishlist">
              <Heart size={21} fill={wished ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="detail-info">
          <div className="detail-brandline"><Link to={`/category/${product.categoryId}`}>{product.category}</Link>{product.badge && <span className="detail-badge">{product.badge}</span>}</div>
          <h1>{product.name}</h1>
          <div className="detail-rating"><Rating value={product.rating} count={product.reviewCount} size={16} /><span className="dot">•</span><span>{reviews.length} written review{reviews.length !== 1 ? 's' : ''}</span></div>

          <div className="detail-price-box">
            <div className="dp-row"><span className="dp-price">₹{product.price.toLocaleString('en-IN')}</span><span className="dp-mrp">M.R.P.: ₹{product.mrp.toLocaleString('en-IN')}</span>{product.discount > 0 && <span className="dp-discount">({product.discount}% off)</span>}</div>
            <p className="dp-note">Inclusive of all taxes · Free delivery on orders above ₹499</p>
          </div>

          <div className={`detail-stock ${product.stock <= 0 ? 'out' : ''}`}>
            <span className="stock-dot" /> {product.stock > 0 ? `In stock${product.stock < 10 ? ` — only ${product.stock} left` : ''}` : 'Currently out of stock'}
          </div>

          <div className="detail-actions">
            <div className="qty-stepper">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><Minus size={16} /></button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity"><Plus size={16} /></button>
            </div>
            <button type="button" className="btn btn-primary btn-lg" disabled={product.stock <= 0} onClick={() => { addToCart(product, qty); }}>
              <ShoppingCart size={18} /> {inCart ? 'Add more to cart' : 'Add to Cart'}
            </button>
            <button type="button" className="btn btn-orange btn-lg" disabled={product.stock <= 0} onClick={() => navigate('/checkout', { state: { buyNow: product, qty } })}><Zap size={18} /> Buy Now</button>
          </div>

          <div className="detail-assurances">
            <div><Truck size={19} /><span><strong>Free delivery</strong><small>On orders over ₹499</small></span></div>
            <div><ShieldCheck size={19} /><span><strong>Secure payment</strong><small>100% protected checkout</small></span></div>
            <div><RotateCcw size={19} /><span><strong>Easy returns</strong><small>Within 30 days</small></span></div>
          </div>

          <div className="detail-description">
            <h3>Product details</h3>
            <p>{product.description}</p>
            {Object.keys(product.specs || {}).length > 0 && (
              <table className="spec-table"><tbody>
                {Object.entries(product.specs).map(([key, value]) => <tr key={key}><th>{key}</th><td>{value}</td></tr>)}
              </tbody></table>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="reviews-section">
        <div className="reviews-head"><h2><MessageSquare size={21} /> Customer reviews</h2><Rating value={product.rating} count={product.reviewCount} size={16} /></div>
        <div className="reviews-layout">
          <form className="review-form" onSubmit={submitReview}>
            <h3>{user ? 'Write a review' : 'Want to review this product?'}</h3>
            {!user ? <p><Link to="/login">Sign in</Link> to share your experience with other shoppers.</p> : (
              <>
                <div className="star-picker">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}><Star size={27} fill={n <= rating ? '#ff9900' : 'none'} color={n <= rating ? '#ff9900' : '#bbb'} /></button>
                  ))}
                  <span>{rating} out of 5</span>
                </div>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Review title (optional)" maxLength={80} />
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did you like or dislike? Share the details…" rows={4} required />
                <button type="submit" className="btn btn-primary" disabled={reviewBusy}>{reviewBusy ? 'Posting…' : 'Submit review'}</button>
              </>
            )}
          </form>
          <div className="review-list">
            {reviews.length === 0 && <div className="no-reviews">No written reviews yet. Be the first to share your thoughts!</div>}
            {reviews.map((review) => (
              <article key={review.id} className="review-item">
                <div className="review-top"><span className="avatar">{review.userName?.charAt(0).toUpperCase()}</span><div><strong>{review.userName}</strong><Rating value={review.rating} showValue={false} /></div><small>{new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>
                <h4>{review.title}</h4>
                <p>{review.comment}</p>
                <span className="verified"><Check size={13} /> Verified ShopZone customer</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="home-section related-section">
          <div className="section-heading"><div><span className="section-eyebrow">YOU MAY ALSO LIKE</span><h2>More from {product.category}</h2></div><button type="button" className="text-link" onClick={() => navigate(`/category/${product.categoryId}`)}>View all <ChevronRight size={16} /></button></div>
          <div className="product-rail">{related.map((p) => <ProductCard key={p.id} product={p} compact />)}</div>
        </section>
      )}
    </div>
  );
}
