import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Wallet, Banknote, Lock, CheckCircle2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

const emptyAddress = { fullName: '', line1: '', line2: '', city: '', state: '', pincode: '', phone: '' };
const methods = [
  { id: 'Card', label: 'Credit / Debit Card', icon: CreditCard, note: 'Visa, Mastercard, RuPay' },
  { id: 'UPI', label: 'UPI', icon: Wallet, note: 'Pay using any UPI app' },
  { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Banknote, note: 'Pay when your order arrives' }
];

export default function Checkout() {
  const { user, cart, cartSubtotal, cartMrp, clearCart, notify } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const buyNow = location.state?.buyNow;
  const buyQty = location.state?.qty || 1;
  const items = buyNow ? [{ productId: buyNow.id, name: buyNow.name, image: buyNow.image, price: buyNow.price, mrp: buyNow.mrp, qty: buyQty, stock: buyNow.stock }] : cart;

  const [address, setAddress] = useState(() => ({
    ...emptyAddress,
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: user?.address || ''
  }));
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [upi, setUpi] = useState('');
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const mrp = items.reduce((sum, i) => sum + (i.mrp || i.price) * i.qty, 0);
  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shipping;
  const itemCount = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);

  const setField = (key, value) => { setAddress((a) => ({ ...a, [key]: value })); setErrors((e) => ({ ...e, [key]: '' })); };
  const setCardField = (key, value) => { setCard((c) => ({ ...c, [key]: value })); setErrors((e) => ({ ...e, [`card.${key}`]: '' })); };

  const validate = () => {
    const next = {};
    if (address.fullName.trim().length < 2) next.fullName = 'Enter the recipient name.';
    if (address.line1.trim().length < 5) next.line1 = 'Enter house number and street.';
    if (address.city.trim().length < 2) next.city = 'Enter your city.';
    if (address.pincode && !/^\d{4,10}$/.test(address.pincode.trim())) next.pincode = 'Use 4–10 digits.';
    if (!address.pincode.trim()) next.pincode = 'Enter PIN / ZIP code.';
    if (address.phone && !/^\d{10,15}$/.test(address.phone.replace(/\s/g, ''))) next.phone = 'Enter a valid phone number.';
    if (paymentMethod === 'Card') {
      const digits = card.number.replace(/\s/g, '');
      if (!/^\d{15,16}$/.test(digits)) next['card.number'] = 'Enter a 15–16 digit card number.';
      if (card.name.trim().length < 3) next['card.name'] = 'Enter the name on card.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) next['card.expiry'] = 'Use MM/YY format.';
      if (!/^\d{3,4}$/.test(card.cvv)) next['card.cvv'] = '3–4 digits.';
    }
    if (paymentMethod === 'UPI' && !/^[\w.\-]+@[\w]+$/.test(upi.trim())) next.upi = 'Enter a valid UPI ID (name@bank).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!user) { notify('Please sign in before placing an order.', 'error'); navigate('/login'); return; }
    if (!items.length) { notify('Your cart is empty.', 'error'); navigate('/cart'); return; }
    if (!validate()) { notify('Please fix the highlighted fields.', 'error'); return; }
    setProcessing(true);
    try {
      // Demo gateway: simulated authorisation. Swap this for Stripe/PayU on the server for live payments.
      await new Promise((resolve) => setTimeout(resolve, 900));
      const { data } = await endpoints.createOrder({ items, address, paymentMethod });
      if (!buyNow) clearCart();
      notify('Order placed successfully!');
      navigate(`/order/${data.order.id}`, { replace: true, state: { justPlaced: true } });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (!items.length) return (
    <div className="container empty-state page-empty"><h2>Nothing to check out</h2><p>Your cart is empty. Add something you love first.</p><Link className="btn btn-orange" to="/category/all">Browse products</Link></div>
  );

  return (
    <div className="container checkout-page">
      <button type="button" className="back-link" onClick={() => navigate(buyNow ? `/product/${buyNow.id}` : '/cart')}><ArrowLeft size={16} /> Back to {buyNow ? 'product' : 'cart'}</button>
      <div className="page-title-row"><h1>Checkout</h1>{!user && <span className="checkout-hint"><Link to="/login">Sign in</Link> to place your order</span>}</div>
      <form onSubmit={placeOrder} noValidate>
        <div className="checkout-layout">
          <div className="checkout-main">
            {/* Address */}
            <section className="check-card">
              <h2><span className="step-no">1</span><MapPin size={19} /> Delivery Address</h2>
              <div className="form-grid">
                {[
                  ['fullName', 'Full name', 'e.g. Aarav Sharma', 'span-2'],
                  ['line1', 'House no., building, street', 'Flat 12, Main Street'],
                  ['line2', 'Area, landmark (optional)', 'Near City Park'],
                  ['city', 'City', 'Mumbai'],
                  ['state', 'State (optional)', 'Maharashtra'],
                  ['pincode', 'PIN / ZIP code', '400001'],
                  ['phone', 'Mobile number', '9876543210', 'span-2']
                ].map(([key, label, placeholder, cls]) => (
                  <label key={key} className={`field ${cls || ''}`}>
                    <span>{label}</span>
                    <input value={address[key]} onChange={(e) => setField(key, e.target.value)} placeholder={placeholder} aria-invalid={!!errors[key]} />
                    {errors[key] && <small className="field-error">{errors[key]}</small>}
                  </label>
                ))}
              </div>
            </section>

            {/* Payment */}
            <section className="check-card">
              <h2><span className="step-no">2</span><CreditCard size={19} /> Payment Method</h2>
              <div className="payment-options">
                {methods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <label key={method.id} className={`payment-option ${paymentMethod === method.id ? 'selected' : ''}`}>
                      <input type="radio" name="payment" checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                      <Icon size={21} />
                      <span><strong>{method.label}</strong><small>{method.note}</small></span>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'Card' && (
                <div className="payment-details">
                  <label className="field span-2"><span>Card number</span><input inputMode="numeric" value={card.number} onChange={(e) => setCardField('number', e.target.value.replace(/[^\d ]/g, '').slice(0, 19))} placeholder="1234 5678 9012 3456" /><small className="field-hint">Demo mode — use any 16-digit number. No real charge is made.</small>{errors['card.number'] && <small className="field-error">{errors['card.number']}</small>}</label>
                  <label className="field span-2"><span>Name on card</span><input value={card.name} onChange={(e) => setCardField('name', e.target.value)} placeholder="AARAV SHARMA" />{errors['card.name'] && <small className="field-error">{errors['card.name']}</small>}</label>
                  <label className="field"><span>Expiry (MM/YY)</span><input value={card.expiry} onChange={(e) => setCardField('expiry', e.target.value.slice(0, 5))} placeholder="12/28" />{errors['card.expiry'] && <small className="field-error">{errors['card.expiry']}</small>}</label>
                  <label className="field"><span>CVV</span><input type="password" value={card.cvv} onChange={(e) => setCardField('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="•••" />{errors['card.cvv'] && <small className="field-error">{errors['card.cvv']}</small>}</label>
                </div>
              )}
              {paymentMethod === 'UPI' && (
                <div className="payment-details">
                  <label className="field span-2"><span>UPI ID</span><input value={upi} onChange={(e) => { setUpi(e.target.value); setErrors((x) => ({ ...x, upi: '' })); }} placeholder="yourname@upi" />{errors.upi && <small className="field-error">{errors.upi}</small>}</label>
                </div>
              )}
              {paymentMethod === 'Cash on Delivery' && <p className="cod-note">💵 Pay in cash or by card when your order is delivered. Please keep exact change handy.</p>}
            </section>

            <section className="check-card">
              <h2><span className="step-no">3</span><ShoppingBag size={19} /> Order Summary</h2>
              <div className="checkout-items">
                {items.map((item) => (
                  <div key={item.productId} className="checkout-item">
                    <img src={item.image} alt="" /><div><strong>{item.name}</strong><small>Qty: {item.qty} · ₹{item.price.toLocaleString('en-IN')} each</small></div>
                    <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="checkout-summary">
            <h3>Price Details</h3>
            <div className="summary-row"><span>Items ({itemCount})</span><span>₹{mrp.toLocaleString('en-IN')}</span></div>
            <div className="summary-row discount"><span>Discount</span><span>− ₹{(mrp - subtotal).toLocaleString('en-IN')}</span></div>
            <div className="summary-row"><span>Delivery</span><span>{shipping ? `₹${shipping}` : 'FREE'}</span></div>
            <div className="summary-row total"><span>Amount Payable</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            <button type="submit" className="btn btn-orange btn-lg full" disabled={processing || !user}>
              {processing ? <><span className="spinner" /> Processing payment…</> : <><Lock size={16} /> Place Order</>}
            </button>
            <p className="summary-secure"><CheckCircle2 size={14} /> Demo payment — no real money is charged.</p>
          </aside>
        </div>
      </form>
    </div>
  );
}
