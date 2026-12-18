import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Zap, Check } from 'lucide-react';
import Rating from './Rating';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product, compact = false }) {
  const { addToCart, toggleWishlist, isWishlisted, cart } = useStore();
  const navigate = useNavigate();
  const inCart = cart.some((item) => item.productId === product.id);
  const wished = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <article className={`product-card ${compact ? 'product-card-compact' : ''}`}>
      <div className="pc-media">
        <Link to={`/product/${product.id}`} className="pc-image-link">
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.badge && <span className="pc-badge">{product.badge}</span>}
        {product.discount > 0 && <span className="pc-discount">-{product.discount}%</span>}
        <button
          type="button"
          className={`pc-wish ${wished ? 'active' : ''}`}
          onClick={() => toggleWishlist(product)}
          title={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="pc-body">
        <div className="pc-category">{product.category}</div>
        <Link to={`/product/${product.id}`} className="pc-name">{product.name}</Link>
        <Rating value={product.rating} count={product.reviewCount} />
        <div className="pc-price-row">
          <span className="pc-price">₹{product.price.toLocaleString('en-IN')}</span>
          <span className="pc-mrp">₹{product.mrp.toLocaleString('en-IN')}</span>
          {product.discount > 0 && <span className="pc-off">{product.discount}% off</span>}
        </div>
        <div className={`pc-stock ${outOfStock ? 'out' : product.stock < 10 ? 'low' : ''}`}>
          {outOfStock ? 'Out of stock' : product.stock < 10 ? `Only ${product.stock} left` : 'In stock'}
        </div>
        <p className="pc-desc">{product.description}</p>
        <div className="pc-actions">
          <button type="button" className="btn btn-primary" disabled={outOfStock} onClick={() => addToCart(product)}>
            {inCart ? <Check size={15} /> : <ShoppingCart size={15} />} {inCart ? 'Add more' : 'Add to Cart'}
          </button>
          <button
            type="button"
            className="btn btn-orange"
            disabled={outOfStock}
            onClick={() => navigate('/checkout', { state: { buyNow: product } })}
          >
            <Zap size={15} /> Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
