import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, ShoppingBag, CalendarDays } from 'lucide-react';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

const statuses = ['Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const statusClass = (s) => `status-${String(s || '').toLowerCase()}`;

export default function Orders() {
  const { user, ready } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return undefined;
    if (!user) { setLoading(false); return undefined; }
    let alive = true;
    endpoints.myOrders().then(({ data }) => { if (alive) { setOrders(data.orders || []); setLoading(false); } })
      .catch((err) => { if (alive) { setError(err.message); setLoading(false); } });
    return () => { alive = false; };
  }, [user, ready]);

  if (!user) return <div className="container empty-state page-empty"><Package size={48} /><h2>Sign in to see your orders</h2><p>Your order history is saved to your account.</p><Link className="btn btn-orange" to="/login">Sign in</Link></div>;
  if (loading) return <div className="container page-empty">Loading orders…</div>;
  if (error) return <div className="container empty-state page-empty"><h2>Couldn't load orders</h2><p>{error}</p></div>;

  return (
    <div className="container orders-page">
      <div className="page-title-row"><h1>Your Orders</h1><span>{orders.length} order{orders.length !== 1 ? 's' : ''}</span></div>
      {!orders.length ? (
        <div className="empty-state"><ShoppingBag size={44} /><h3>No orders yet</h3><p>When you place an order it will appear here.</p><Link className="btn btn-primary" to="/category/all">Start shopping</Link></div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.id} className="order-card">
              <header>
                <div><span>Order placed</span><strong><CalendarDays size={14} /> {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></div>
                <div><span>Order ID</span><strong className="mono">#{order.id}</strong></div>
                <div><span>Total</span><strong>₹{order.total.toLocaleString('en-IN')}</strong></div>
                <div><span>Status</span><strong className={statusClass(order.status)}>{order.status}</strong></div>
                <Link to={`/order/${order.id}`} className="btn btn-outline small">View details <ChevronRight size={14} /></Link>
              </header>
              <div className="order-progress">
                {statuses.map((stage, i) => {
                  const currentIndex = statuses.indexOf(order.status);
                  const done = order.status === 'Cancelled' ? i === 0 : currentIndex >= i;
                  return <div key={stage} className={`progress-step ${done ? 'done' : ''}`}><span>{done ? '✓' : i + 1}</span><small>{stage}</small></div>;
                })}
              </div>
              <div className="order-card-items">
                {order.items.map((item) => (
                  <Link to={`/product/${item.productId}`} key={item.productId} className="oci">
                    <img src={item.image} alt="" /><div><strong>{item.name}</strong><small>Qty {item.qty} · ₹{item.price.toLocaleString('en-IN')}</small></div>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
