import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, ShoppingCart, Users, TrendingUp, Plus, Pencil, Trash2, X, Search, Download, ShieldAlert, ChevronRight } from 'lucide-react';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'users', label: 'Users', icon: Users }
];

const blankProduct = { name: '', description: '', categoryId: '', price: '', mrp: '', stock: '', image: '', badge: '', trending: false, bestSeller: false, deal: false, specs: '' };
const blankCategory = { name: '', icon: '🛍️', color: '#e5e7eb', description: '' };

const parseSpecs = (text) => {
  const specs = {};
  String(text || '').split('\n').forEach((line) => {
    const [key, ...rest] = line.split(':');
    if (key.trim() && rest.length) specs[key.trim()] = rest.join(':').trim();
  });
  return specs;
};
const specsToText = (specs) => Object.entries(specs || {}).map(([k, v]) => `${k}: ${v}`).join('\n');
const rupees = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function Admin() {
  const { user, ready, categories, setCategories, notify } = useStore();
  const [tab, setTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productSearch, setProductSearch] = useState('');
  const [productModal, setProductModal] = useState(null);
  const [categoryModal, setCategoryModal] = useState(null);
  const [formBusy, setFormBusy] = useState(false);

  const load = async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    try {
      const [p, o, u, s] = await Promise.all([
        endpoints.products({}), endpoints.adminOrders(), endpoints.users(), endpoints.stats()
      ]);
      setProducts(p.data.products || []);
      setOrders(o.data.orders || []);
      setUsers(u.data.users || []);
      setStats(s.data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (ready) load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [ready, user?.id, user?.role]);

  if (!ready) return <div className="container page-empty">Loading…</div>;
  if (!user) return <div className="container empty-state page-empty"><ShieldAlert size={48} /><h2>Sign in to continue</h2><p>The admin dashboard requires an authenticated account.</p><Link className="btn btn-orange" to="/login">Sign in</Link></div>;
  if (user.role !== 'admin') return <div className="container empty-state page-empty"><ShieldAlert size={48} /><h2>Admin access only</h2><p>Your account doesn't have permission to view this page.</p><Link className="btn btn-primary" to="/">Go to store</Link></div>;

  const filteredProducts = products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(productSearch.toLowerCase()));

  /* ---------------- Product CRUD ---------------- */
  const saveProduct = async (e) => {
    e.preventDefault();
    const f = productModal.form;
    if (f.name.trim().length < 3) return notify('Product name must be at least 3 characters.', 'error');
    if (!f.image || !/^https?:\/\//i.test(f.image)) return notify('Enter a valid image URL (http or https).', 'error');
    if (Number(f.mrp) < Number(f.price)) return notify('MRP cannot be lower than price.', 'error');
    if (!f.categoryId) return notify('Choose a category.', 'error');
    const payload = {
      name: f.name.trim(), description: f.description.trim(), categoryId: f.categoryId,
      price: Number(f.price), mrp: Number(f.mrp), stock: Number(f.stock) || 0,
      image: f.image.trim(), images: [f.image.trim()], badge: f.badge.trim(),
      trending: !!f.trending, bestSeller: !!f.bestSeller, deal: !!f.deal,
      specs: parseSpecs(f.specs)
    };
    setFormBusy(true);
    try {
      if (productModal.id) await endpoints.updateProduct(productModal.id, payload);
      else await endpoints.createProduct(payload);
      notify(productModal.id ? 'Product updated.' : 'Product added to catalogue.');
      setProductModal(null);
      await load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setFormBusy(false); }
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    try {
      await endpoints.deleteProduct(product.id);
      notify('Product deleted.');
      setProducts((list) => list.filter((p) => p.id !== product.id));
    } catch (err) { notify(err.message, 'error'); }
  };

  /* ---------------- Category CRUD ---------------- */
  const saveCategory = async (e) => {
    e.preventDefault();
    const f = categoryModal.form;
    if (f.name.trim().length < 2) return notify('Category name is required.', 'error');
    setFormBusy(true);
    try {
      if (categoryModal.id) await endpoints.updateCategory(categoryModal.id, f);
      else await endpoints.createCategory(f);
      const { data } = await endpoints.categories();
      setCategories(data.categories || []);
      notify(categoryModal.id ? 'Category updated.' : 'Category created.');
      setCategoryModal(null);
    } catch (err) { notify(err.message, 'error'); }
    finally { setFormBusy(false); }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category “${category.name}”?`)) return;
    try {
      await endpoints.deleteCategory(category.id);
      const { data } = await endpoints.categories();
      setCategories(data.categories || []);
      notify('Category deleted.');
    } catch (err) { notify(err.message, 'error'); }
  };

  /* ---------------- Orders / users ---------------- */
  const changeStatus = async (order, status) => {
    try {
      await endpoints.updateOrder(order.id, status);
      setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status } : o)));
      notify(`Order #${order.id} marked ${status}.`);
    } catch (err) { notify(err.message, 'error'); }
  };

  const changeRole = async (target, role) => {
    try {
      await endpoints.updateUserRole(target.id, role);
      setUsers((list) => list.map((u) => (u.id === target.id ? { ...u, role } : u)));
      notify(`${target.name} is now ${role === 'admin' ? 'an admin' : 'a customer'}.`);
    } catch (err) { notify(err.message, 'error'); }
  };

  const exportCsv = () => {
    const rows = [['Order ID', 'Customer', 'Date', 'Total', 'Status'], ...orders.map((o) => [o.id, o.userName, o.createdAt, o.total, o.status])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'shopzone-orders.csv'; link.click();
    URL.revokeObjectURL(url);
    notify('Orders exported as CSV.');
  };

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-brand"><LayoutDashboard size={20} /><span>ShopZone <strong>Admin</strong></span></div>
          <nav>
            {tabs.map((item) => {
              const Icon = item.icon;
              return <button key={item.id} type="button" className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}><Icon size={17} /> {item.label} <ChevronRight size={13} /></button>;
            })}
          </nav>
          <div className="admin-sidebar-foot"><Link to="/">← Back to store</Link><small>Signed in as {user.email}</small></div>
        </aside>

        <div className="admin-content">
          <header className="admin-header">
            <div><span>ADMIN PANEL</span><h1>{tabs.find((t) => t.id === tab).label}</h1></div>
            <button type="button" className="btn btn-outline small" onClick={load}>↻ Refresh</button>
          </header>

          {loading && <div className="admin-loading">Loading dashboard data…</div>}

          {/* DASHBOARD */}
          {!loading && tab === 'dashboard' && stats && (
            <>
              <div className="stat-grid">
                <div className="stat-card"><span><TrendingUp size={18} /> Total Revenue</span><strong>{rupees(stats.totalRevenue)}</strong><small>{stats.totalOrders} orders placed</small></div>
                <div className="stat-card"><span><ShoppingCart size={18} /> Total Orders</span><strong>{stats.totalOrders}</strong><small>{stats.averageOrderValue} avg. order value</small></div>
                <div className="stat-card"><span><Package size={18} /> Products</span><strong>{stats.totalProducts}</strong><small>{stats.totalUnits} units sold</small></div>
                <div className="stat-card"><span><Users size={18} /> Customers</span><strong>{stats.totalUsers}</strong><small>Registered accounts</small></div>
              </div>
              <div className="admin-two-col">
                <section className="admin-card">
                  <h3>Revenue — last 7 days</h3>
                  <div className="bar-chart">
                    {stats.revenueByDay.map((d) => {
                      const max = Math.max(...stats.revenueByDay.map((x) => x.amount), 1);
                      return <div key={d.day} className="bar-col"><span className="bar-value">{d.amount ? rupees(d.amount) : ''}</span><div className="bar" style={{ height: `${Math.max(4, (d.amount / max) * 100)}%` }} /><small>{d.day.slice(5)}</small></div>;
                    })}
                  </div>
                </section>
                <section className="admin-card">
                  <h3>Orders by status</h3>
                  <div className="status-list">
                    {stats.byStatus.map((s) => (
                      <div key={s.status} className="status-list-row"><span className={`status-pill status-${s.status.toLowerCase()}`}>{s.status}</span><div className="progress-track"><div style={{ width: `${stats.totalOrders ? (s.count / stats.totalOrders) * 100 : 0}%` }} /></div><strong>{s.count}</strong></div>
                    ))}
                  </div>
                </section>
              </div>
              <section className="admin-card">
                <h3>Top products by popularity</h3>
                <div className="top-products">
                  {stats.topProducts.map((p, i) => <div key={p.id} className="top-product"><span className="rank">{i + 1}</span><img src={p.image} alt="" /><div><strong>{p.name}</strong><small>{p.reviewCount.toLocaleString('en-IN')} ratings · {rupees(p.price)}</small></div></div>)}
                </div>
              </section>
            </>
          )}

          {/* PRODUCTS */}
          {!loading && tab === 'products' && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div className="admin-search"><Search size={16} /><input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search products…" /></div>
                <button type="button" className="btn btn-primary" onClick={() => setProductModal({ form: { ...blankProduct, categoryId: categories[0]?.id || '' } })}><Plus size={16} /> Add Product</button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Discount</th><th>Stock</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td><div className="table-product"><img src={p.image} alt="" /><div><strong>{p.name}</strong><small>{p.badge || '—'}</small></div></div></td>
                        <td>{p.category}</td>
                        <td><strong>{rupees(p.price)}</strong><small className="muted">MRP {rupees(p.mrp)}</small></td>
                        <td><span className="discount-tag">{p.discount}%</span></td>
                        <td><span className={p.stock < 10 ? 'low-stock' : ''}>{p.stock}</span></td>
                        <td><div className="row-actions">
                          <button type="button" title="Edit" onClick={() => setProductModal({ id: p.id, form: { ...p, specs: specsToText(p.specs), images: undefined } })}><Pencil size={15} /></button>
                          <button type="button" title="Delete" className="danger" onClick={() => deleteProduct(p)}><Trash2 size={15} /></button>
                        </div></td>
                      </tr>
                    ))}
                    {!filteredProducts.length && <tr><td colSpan="6" className="table-empty">No products match your search.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CATEGORIES */}
          {!loading && tab === 'categories' && (
            <section className="admin-card">
              <div className="admin-card-head"><h3>Manage Categories</h3><button type="button" className="btn btn-primary" onClick={() => setCategoryModal({ form: { ...blankCategory } })}><Plus size={16} /> Add Category</button></div>
              <div className="category-admin-grid">
                {categories.map((c) => {
                  const count = products.filter((p) => p.categoryId === c.id).length;
                  return (
                    <div key={c.id} className="category-admin-card" style={{ background: c.color }}>
                      <span className="cat-admin-icon">{c.icon}</span>
                      <div><strong>{c.name}</strong><small>{count} products · {c.id}</small></div>
                      <div className="row-actions">
                        <button type="button" title="Edit" onClick={() => setCategoryModal({ id: c.id, form: { ...c } })}><Pencil size={15} /></button>
                        <button type="button" title="Delete" className="danger" onClick={() => deleteCategory(c)}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ORDERS */}
          {!loading && tab === 'orders' && (
            <section className="admin-card">
              <div className="admin-card-head"><h3>All Orders ({orders.length})</h3><button type="button" className="btn btn-outline small" onClick={exportCsv}><Download size={15} /> Export CSV</button></div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td><Link to={`/order/${o.id}`} className="mono link">#{o.id}</Link></td>
                        <td><strong>{o.userName}</strong><small className="muted">{o.address?.city}</small></td>
                        <td>{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                        <td><strong>{rupees(o.total)}</strong></td>
                        <td><select className={`status-select status-${o.status.toLowerCase()}`} value={o.status} onChange={(e) => changeStatus(o, e.target.value)}>
                          {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                        </select></td>
                      </tr>
                    ))}
                    {!orders.length && <tr><td colSpan="6" className="table-empty">No orders placed yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* USERS */}
          {!loading && tab === 'users' && (
            <section className="admin-card">
              <div className="admin-card-head"><h3>Registered Users ({users.length})</h3></div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Role</th></tr></thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td><div className="table-product"><span className="user-avatar">{u.name?.charAt(0).toUpperCase()}</span><strong>{u.name}</strong></div></td>
                        <td>{u.email}</td>
                        <td>{u.phone || '—'}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</td>
                        <td><select className={`status-select ${u.role === 'admin' ? 'status-confirmed' : 'status-pending'}`} value={u.role} onChange={(e) => changeRole(u, e.target.value)} disabled={u.id === user.id}>
                          <option value="user">Customer</option><option value="admin">Admin</option>
                        </select></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Product modal */}
      {productModal && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setProductModal(null); }}>
          <div className="modal">
            <div className="modal-head"><h3>{productModal.id ? 'Edit Product' : 'Add New Product'}</h3><button type="button" onClick={() => setProductModal(null)} aria-label="Close"><X size={20} /></button></div>
            <form onSubmit={saveProduct} className="modal-body">
              <label className="field span-2"><span>Product name *</span><input value={productModal.form.name} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, name: e.target.value } })} placeholder="e.g. Sony WH-1000XM5 Headphones" /></label>
              <label className="field span-2"><span>Description</span><textarea rows={3} value={productModal.form.description} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, description: e.target.value } })} placeholder="What makes this product special?" /></label>
              <label className="field"><span>Category *</span><select value={productModal.form.categoryId} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, categoryId: e.target.value } })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              <label className="field"><span>Badge</span><input value={productModal.form.badge} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, badge: e.target.value } })} placeholder="Best Seller" /></label>
              <label className="field"><span>Price (₹) *</span><input type="number" min="1" value={productModal.form.price} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, price: e.target.value } })} /></label>
              <label className="field"><span>MRP (₹) *</span><input type="number" min="1" value={productModal.form.mrp} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, mrp: e.target.value } })} /></label>
              <label className="field"><span>Stock *</span><input type="number" min="0" value={productModal.form.stock} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, stock: e.target.value } })} /></label>
              <label className="field"><span>Image URL *</span><input value={productModal.form.image} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, image: e.target.value } })} placeholder="https://images.unsplash.com/photo-…" /></label>
              <label className="field span-2"><span>Specifications <small>(one “Key: Value” per line)</small></span><textarea rows={3} value={productModal.form.specs || ''} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, specs: e.target.value } })} placeholder={'Brand: Sony\nBattery: 30 hours'} /></label>
              <div className="flag-row span-2">
                {[['trending', 'Trending'], ['bestSeller', 'Best Seller'], ['deal', "Today's Deal"]].map(([key, label]) => (
                  <label key={key} className="check-row"><input type="checkbox" checked={!!productModal.form[key]} onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, [key]: e.target.checked } })} /> {label}</label>
                ))}
              </div>
              {productModal.form.image && <img className="modal-preview" src={productModal.form.image} alt="Preview" />}
              <div className="modal-actions span-2"><button type="button" className="btn btn-outline" onClick={() => setProductModal(null)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={formBusy}>{formBusy ? 'Saving…' : (productModal.id ? 'Save changes' : 'Add product')}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Category modal */}
      {categoryModal && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setCategoryModal(null); }}>
          <div className="modal modal-small">
            <div className="modal-head"><h3>{categoryModal.id ? 'Edit Category' : 'Add Category'}</h3><button type="button" onClick={() => setCategoryModal(null)} aria-label="Close"><X size={20} /></button></div>
            <form onSubmit={saveCategory} className="modal-body">
              <label className="field"><span>Name *</span><input value={categoryModal.form.name} onChange={(e) => setCategoryModal({ ...categoryModal, form: { ...categoryModal.form, name: e.target.value } })} /></label>
              <label className="field"><span>Icon (emoji)</span><input value={categoryModal.form.icon} onChange={(e) => setCategoryModal({ ...categoryModal, form: { ...categoryModal.form, icon: e.target.value } })} /></label>
              <label className="field"><span>Tile colour</span><input type="color" value={categoryModal.form.color} onChange={(e) => setCategoryModal({ ...categoryModal, form: { ...categoryModal.form, color: e.target.value } })} /></label>
              <label className="field"><span>Description</span><input value={categoryModal.form.description} onChange={(e) => setCategoryModal({ ...categoryModal, form: { ...categoryModal.form, description: e.target.value } })} /></label>
              <div className="modal-actions"><button type="button" className="btn btn-outline" onClick={() => setCategoryModal(null)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={formBusy}>{formBusy ? 'Saving…' : 'Save category'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
