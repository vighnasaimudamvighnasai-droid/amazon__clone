import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, CreditCard, ChevronRight, Download } from 'lucide-react';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

const statusClass = (s) => `status-${String(s || '').toLowerCase()}`;

export default function OrderConfirmation() {
  const { id } = useParams();
  const { notify } = useStore();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    endpoints.order(id).then(({ data }) => { if (alive) { setOrder(data.order); setLoading(false); } })
      .catch((err) => { if (alive) { setError(err.message); setLoading(false); } });
    return () => { alive = false; };
  }, [id]);

  if (loading) return <div className="container page-empty">Loading order…</div>;
  if (error || !order) return <div className="container empty-state page-empty"><h2>Order not found</h2><p>{error}</p><Link className="btn btn-primary" to="/orders">View your orders</Link></div>;

  const date = new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const downloadInvoice = () => {
    const escape = (value) => String(value ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const itemRows = order.items.map((item) => `<tr><td>${escape(item.name)}</td><td>${item.qty}</td><td>₹${item.price}</td><td>₹${item.price * item.qty}</td></tr>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${escape(order.id)}</title><style>body{font-family:Arial,sans-serif;padding:36px;color:#111}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f2f2f2}h1{color:#131921}.total{font-size:20px;font-weight:bold}</style></head><body><h1>ShopZone — Invoice</h1><p><strong>Order:</strong> ${escape(order.id)} &nbsp; <strong>Date:</strong> ${escape(date)}</p><p><strong>Bill to:</strong> ${escape(order.address.fullName)}, ${escape(order.address.line1)}, ${escape(order.address.city)} — ${escape(order.address.pincode)}</p><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${itemRows}</tbody></table><p>Subtotal: ₹${order.subtotal} &nbsp; Delivery: ₹${order.shipping}</p><p class="total">Total paid: ₹${order.total}</p><p>Payment: ${escape(order.paymentMethod)} · ${escape(order.transactionId)}</p><small>Thank you for shopping with ShopZone.</small></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `shopzone-invoice-${order.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Invoice downloaded.');
  };

  return (
    <div className="container order-page">
      <div className="order-success">
        <CheckCircle2 size={46} />
        <h1>Thank you, {order.userName}! Your order is confirmed.</h1>
        <p>We'll send you updates as your package makes its way to you.</p>
        <div className="order-meta"><span>Order ID <strong>#{order.id}</strong></span><span>Placed on <strong>{date}</strong></span><span className={statusClass(order.status)}>{order.status}</span></div>
      </div>

      <div className="order-layout">
        <div className="order-main">
          <section className="check-card">
            <h2><Package size={19} /> Items in this order</h2>
            <div className="checkout-items">
              {order.items.map((item) => (
                <div key={item.productId} className="checkout-item">
                  <Link to={`/product/${item.productId}`}><img src={item.image} alt="" /></Link>
                  <div><Link to={`/product/${item.productId}`}><strong>{item.name}</strong></Link><small>Qty: {item.qty} · ₹{item.price.toLocaleString('en-IN')} each</small></div>
                  <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="check-card">
            <h2><MapPin size={19} /> Delivery address</h2>
            <p className="address-block"><strong>{order.address.fullName}</strong><br />{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}<br />{order.address.city}{order.address.state ? `, ${order.address.state}` : ''} — {order.address.pincode}<br />📞 {order.address.phone || 'Not provided'}</p>
          </section>
        </div>
        <aside className="order-side">
          <section className="check-card">
            <h2><CreditCard size={19} /> Payment</h2>
            <div className="summary-row"><span>Method</span><span>{order.paymentMethod}</span></div>
            <div className="summary-row"><span>Status</span><span>{order.paymentStatus}</span></div>
            <div className="summary-row"><span>Transaction</span><span className="mono">{order.transactionId}</span></div>
            <div className="summary-row"><span>Subtotal</span><span>₹{order.subtotal.toLocaleString('en-IN')}</span></div>
            <div className="summary-row"><span>Delivery</span><span>{order.shipping ? `₹${order.shipping}` : 'FREE'}</span></div>
            <div className="summary-row total"><span>Paid</span><span>₹{order.total.toLocaleString('en-IN')}</span></div>
            <button type="button" className="btn btn-outline full" onClick={downloadInvoice}><Download size={15} /> Download invoice</button>
          </section>
          <div className="order-next">
            <h3>What's next?</h3>
            <p>Track this order any time from your account. Estimated delivery in 3–6 business days.</p>
            <Link className="text-link" to="/orders">View all orders <ChevronRight size={16} /></Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
