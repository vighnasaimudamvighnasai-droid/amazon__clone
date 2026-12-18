import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Heart, Minus, Plus, ArrowRight, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Cart() {
  const { cart, cartSubtotal, cartMrp, cartCount, updateQty, removeFromCart, toggleWishlist, isWishlisted } = useStore();
  const navigate = useNavigate();
  const shipping = cartSubtotal >= 499 || cartSubtotal === 0 ? 0 : 49;
  const savings = cartMrp - cartSubtotal;
  const total = cartSubtotal + shipping;

  if (!cart.length) return (
    <div className="container empty-state page-empty">
      <div className="empty-icon"><ShoppingCart size={54} /></div>
      <h2>Your ShopZone cart is empty</h2>
      <p>Add items from your favourite categories to get started.</p>
      <Link className="btn btn-orange btn-lg" to="/category/all">Start shopping <ArrowRight size={17} /></Link>
    </div>
  );

  return (
    <div className="container cart-page">
      <div className="page-title-row"><h1>Shopping Cart</h1><span>{cartCount} item{cartCount !== 1 ? 's' : ''}</span></div>
      <div className="cart-layout">
        <div className="cart-items">
          <div className="cart-delivery-banner"><strong>🚚 Free delivery</strong> on this order — you're saving ₹{shipping || 49} on shipping.</div>
          {cart.map((item) => (
            <article key={item.productId} className="cart-item">
              <Link to={`/product/${item.productId}`} className="ci-image"><img src={item.image} alt={item.name} /></Link>
              <div className="ci-details">
                <Link to={`/product/${item.productId}`} className="ci-name">{item.name}</Link>
                <span className="ci-stock">{item.stock > 0 ? '✓ In stock' : 'Out of stock'}</span>
                <button type="button" className="ci-wish" onClick={() => { toggleWishlist({ id: item.productId }); removeFromCart(item.productId); }}><Heart size={14} fill={isWishlisted(item.productId) ? 'currentColor' : 'none'} /> Save for later</button>
                <button type="button" className="ci-remove" onClick={() => removeFromCart(item.productId)}><Trash2 size={14} /> Delete</button>
              </div>
              <div className="ci-controls">
                <div className="qty-stepper">
                  <button type="button" onClick={() => updateQty(item.productId, item.qty - 1)} disabled={item.qty <= 1} aria-label="Decrease"><Minus size={15} /></button>
                  <span>{item.qty}</span>
                  <button type="button" onClick={() => updateQty(item.productId, item.qty + 1)} disabled={item.qty >= Math.min(item.stock ?? 10, 10)} aria-label="Increase"><Plus size={15} /></button>
                </div>
                <strong className="ci-price">₹{(item.price * item.qty).toLocaleString('en-IN')}</strong>
                {item.mrp > item.price && <small className="ci-mrp">₹{(item.mrp * item.qty).toLocaleString('en-IN')}</small>}
              </div>
            </article>
          ))}
        </div>

        <aside className="order-summary">
          <h3>Price Details</h3>
          <div className="summary-row"><span>Price ({cartCount} items)</span><span>₹{cartMrp.toLocaleString('en-IN')}</span></div>
          <div className="summary-row discount"><span>Discount</span><span>− ₹{savings.toLocaleString('en-IN')}</span></div>
          <div className="summary-row"><span>Delivery Charges</span><span>{shipping === 0 ? <><s>₹49</s> <em className="free">FREE</em></> : `₹${shipping}`}</span></div>
          <div className="summary-row total"><span>Total Amount</span><span>₹{total.toLocaleString('en-IN')}</span></div>
          <div className="summary-savings">🎉 You will save ₹{(savings + (shipping === 0 ? 49 : 0)).toLocaleString('en-IN')} on this order</div>
          <button type="button" className="btn btn-orange btn-lg full" onClick={() => navigate('/checkout')}><Lock size={16} /> Proceed to Checkout</button>
          <p className="summary-secure">🔒 Safe and secure payments · Easy returns</p>
          <Link className="continue-link" to="/category/all">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
