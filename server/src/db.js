/**
 * Database adapter.
 *
 * Two modes, one interface:
 *  1. Supabase mode (when SUPABASE_URL + SUPABASE_SERVICE_KEY are set)
 *  2. Local JSON mode (zero setup, so the app always runs out of the box)
 *
 * All route handlers only use the exported functions below, so switching
 * modes requires no code changes — just environment variables.
 */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');
const { categories, buildProducts, buildUsers } = require('./seed');

// Vercel's filesystem is read-only except /tmp.
const DB_FILE = process.env.VERCEL
  ? path.join(require('os').tmpdir(), 'shopzone-db.json')
  : path.join(__dirname, '..', 'data', 'db.json');
// The data folder is gitignored, so it may not exist on a fresh checkout.
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const hasSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);

const adminClient = hasSupabase
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;

const anonClient =
  hasSupabase && process.env.SUPABASE_ANON_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
        auth: { autoRefreshToken: false, persistSession: false }
      })
    : adminClient;

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
const clone = (value) => JSON.parse(JSON.stringify(value));

function localSeed() {
  const users = buildUsers().map((user) => ({
    ...user,
    passwordHash: bcrypt.hashSync(user.password, 10),
    password: undefined
  }));
  return {
    products: buildProducts(),
    categories: clone(categories),
    users,
    carts: {},
    wishlists: {},
    orders: [],
    reviews: []
  };
}

function readLocal() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = localSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (error) {
    console.error('Local database corrupted, reseeding:', error.message);
    const seed = localSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
}

function writeLocal(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

/** Reset local database back to seed data (used by npm run seed). */
function resetLocal() {
  if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
  return readLocal();
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

async function getCategories() {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('categories').select('*').order('name');
    if (error) throw error;
    return data || [];
  }
  return readLocal().categories;
}

async function createCategory(input) {
  const category = { id: input.id || uid('cat'), ...input };
  if (hasSupabase) {
    const { data, error } = await adminClient.from('categories').insert(category).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  db.categories.push(category);
  writeLocal(db);
  return category;
}

async function updateCategory(id, patch) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('categories').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  const index = db.categories.findIndex((c) => c.id === id);
  if (index === -1) return null;
  db.categories[index] = { ...db.categories[index], ...patch };
  writeLocal(db);
  return db.categories[index];
}

async function deleteCategory(id) {
  if (hasSupabase) {
    const { error } = await adminClient.from('categories').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const db = readLocal();
  db.categories = db.categories.filter((c) => c.id !== id);
  writeLocal(db);
  return true;
}

/* ------------------------------------------------------------------ */
/* Products                                                           */
/* ------------------------------------------------------------------ */

async function getProducts(filters = {}) {
  let products;
  if (hasSupabase) {
    const { data, error } = await adminClient.from('products').select('*');
    if (error) throw error;
    products = data || [];
  } else {
    products = readLocal().products;
  }

  const { category, search, sort, minPrice, maxPrice, rating, onlyDeals, onlyStock } = filters;
  if (category && category !== 'all') products = products.filter((p) => p.categoryId === category || p.category === category);
  if (search) {
    const q = String(search).toLowerCase().trim();
    products = products.filter((p) =>
      [p.name, p.description, p.category, ...Object.values(p.specs || {})].join(' ').toLowerCase().includes(q)
    );
  }
  if (minPrice !== undefined && minPrice !== '') products = products.filter((p) => p.price >= Number(minPrice));
  if (maxPrice !== undefined && maxPrice !== '') products = products.filter((p) => p.price <= Number(maxPrice));
  if (rating) products = products.filter((p) => p.rating >= Number(rating));
  if (onlyDeals === 'true' || onlyDeals === true) products = products.filter((p) => p.deal || p.discount > 0);
  if (onlyStock === 'true' || onlyStock === true) products = products.filter((p) => p.stock > 0);

  switch (sort) {
    case 'price-low': products.sort((a, b) => a.price - b.price); break;
    case 'price-high': products.sort((a, b) => b.price - a.price); break;
    case 'rating': products.sort((a, b) => b.rating - a.rating); break;
    case 'discount': products.sort((a, b) => b.discount - a.discount); break;
    case 'newest': products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
    default: products.sort((a, b) => b.rating * Math.log(b.reviewCount + 2) - a.rating * Math.log(a.reviewCount + 2));
  }
  return clone(products);
}

async function getProduct(id) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('products').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data || null;
  }
  return readLocal().products.find((p) => p.id === id || p.slug === id) || null;
}

async function createProduct(input) {
  const product = {
    ...input,
    id: input.id || uid('p'),
    createdAt: input.createdAt || new Date().toISOString(),
    discount: Math.max(0, Math.round(((Number(input.mrp) - Number(input.price)) / Number(input.mrp || 1)) * 100)),
    rating: Number(input.rating) || 4.5,
    reviewCount: Number(input.reviewCount) || 0,
    images: input.images && input.images.length ? input.images : [input.image]
  };
  if (hasSupabase) {
    const { data, error } = await adminClient.from('products').insert(product).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  db.products.unshift(product);
  writeLocal(db);
  return product;
}

async function updateProduct(id, patch) {
  const merged = { ...patch };
  if (patch.price !== undefined || patch.mrp !== undefined) {
    const db = hasSupabase ? null : readLocal();
    const current = hasSupabase ? await getProduct(id) : db.products.find((p) => p.id === id);
    if (current) {
      const mrp = Number(merged.mrp ?? current.mrp);
      const price = Number(merged.price ?? current.price);
      merged.discount = Math.max(0, Math.round(((mrp - price) / (mrp || 1)) * 100));
    }
  }
  if (hasSupabase) {
    const { data, error } = await adminClient.from('products').update(merged).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  db.products[index] = { ...db.products[index], ...merged };
  writeLocal(db);
  return db.products[index];
}

async function deleteProduct(id) {
  if (hasSupabase) {
    const { error } = await adminClient.from('products').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const db = readLocal();
  db.products = db.products.filter((p) => p.id !== id);
  writeLocal(db);
  return true;
}

/* ------------------------------------------------------------------ */
/* Users                                                              */
/* ------------------------------------------------------------------ */

const publicUser = (user) => {
  if (!user) return null;
  const { passwordHash, password, ...safe } = user;
  return safe;
};

async function findUserByEmail(email) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('profiles').select('*').eq('email', email.toLowerCase()).maybeSingle();
    if (error) throw error;
    return data || null;
  }
  return readLocal().users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
}

async function getUserById(id) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('profiles').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data || null;
  }
  return readLocal().users.find((u) => u.id === id) || null;
}

async function createUser(input) {
  const user = {
    id: input.id || uid('u'),
    name: input.name,
    email: String(input.email).toLowerCase(),
    passwordHash: input.passwordHash,
    role: input.role || 'user',
    phone: input.phone || '',
    address: input.address || '',
    createdAt: new Date().toISOString()
  };
  if (hasSupabase) {
    const { data, error } = await adminClient.from('profiles').insert(user).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  db.users.push(user);
  writeLocal(db);
  return user;
}

async function updateUser(id, patch) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('profiles').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  db.users[index] = { ...db.users[index], ...patch };
  writeLocal(db);
  return db.users[index];
}

async function listUsers() {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('profiles').select('*').order('createdAt');
    if (error) throw error;
    return data || [];
  }
  return readLocal().users.map(publicUser);
}

/** Supabase Auth helpers (used only when Supabase is configured). */
async function supabaseSignUp(email, password, name) {
  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name }
  });
  if (error) throw error;
  return data.user;
}

async function supabaseSignIn(email, password) {
  const { data, error } = await anonClient.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

/* ------------------------------------------------------------------ */
/* Cart & wishlist                                                     */
/* ------------------------------------------------------------------ */

async function getCart(userId) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('carts').select('items').eq('userId', userId).maybeSingle();
    if (error) throw error;
    return data?.items || [];
  }
  return readLocal().carts[userId] || [];
}

async function saveCart(userId, items) {
  if (hasSupabase) {
    const { error } = await adminClient.from('carts').upsert({ userId, items, updatedAt: new Date().toISOString() }, { onConflict: 'userId' });
    if (error) throw error;
  } else {
    const db = readLocal();
    db.carts[userId] = items;
    writeLocal(db);
  }
  return items;
}

async function getWishlist(userId) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('wishlists').select('productId').eq('userId', userId);
    if (error) throw error;
    return (data || []).map((row) => row.productId);
  }
  return readLocal().wishlists[userId] || [];
}

async function setWishlist(userId, ids) {
  if (hasSupabase) {
    const { error: delError } = await adminClient.from('wishlists').delete().eq('userId', userId);
    if (delError) throw delError;
    if (ids.length) {
      const { error } = await adminClient.from('wishlists').insert(ids.map((productId) => ({ userId, productId })));
      if (error) throw error;
    }
  } else {
    const db = readLocal();
    db.wishlists[userId] = ids;
    writeLocal(db);
  }
  return ids;
}

/* ------------------------------------------------------------------ */
/* Orders                                                             */
/* ------------------------------------------------------------------ */

async function createOrder(order) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('orders').insert(order).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  db.orders.unshift(order);
  writeLocal(db);
  return order;
}

async function getOrder(id) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('orders').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data || null;
  }
  return readLocal().orders.find((o) => o.id === id) || null;
}

async function getOrders(userId) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('orders').select('*').eq('userId', userId).order('createdAt', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocal().orders.filter((o) => o.userId === userId);
}

async function listOrders() {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('orders').select('*').order('createdAt', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocal().orders;
}

async function updateOrder(id, patch) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('orders').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const db = readLocal();
  const index = db.orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  db.orders[index] = { ...db.orders[index], ...patch };
  writeLocal(db);
  return db.orders[index];
}

/* ------------------------------------------------------------------ */
/* Reviews                                                            */
/* ------------------------------------------------------------------ */

async function getReviews(productId) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('reviews').select('*').eq('productId', productId).order('createdAt', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocal().reviews.filter((r) => r.productId === productId);
}

async function addReview(review) {
  if (hasSupabase) {
    const { data, error } = await adminClient.from('reviews').insert(review).select().single();
    if (error) throw error;
    const all = await getReviews(review.productId);
    const avg = all.reduce((sum, r) => sum + r.rating, 0) / all.length;
    await updateProduct(review.productId, { rating: Number(avg.toFixed(1)), reviewCount: all.length });
    return data;
  }
  const db = readLocal();
  db.reviews.unshift(review);
  const all = db.reviews.filter((r) => r.productId === review.productId);
  const avg = all.reduce((sum, r) => sum + r.rating, 0) / all.length;
  const product = db.products.find((p) => p.id === review.productId);
  if (product) {
    product.rating = Number(avg.toFixed(1));
    product.reviewCount = all.length;
  }
  writeLocal(db);
  return review;
}

async function getSalesStats() {
  const orders = await listOrders();
  const products = await getProducts({ sort: 'newest' });
  const users = await listUsers();
  const delivered = orders.filter((o) => o.status !== 'Cancelled');
  const revenue = delivered.reduce((sum, o) => sum + o.total, 0);
  const units = delivered.reduce((sum, o) => sum + o.items.reduce((n, i) => n + i.qty, 0), 0);
  const byStatus = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length
  }));
  const topProducts = products
    .slice()
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 6)
    .map((p) => ({ id: p.id, name: p.name, price: p.price, reviewCount: p.reviewCount, image: p.image }));
  const revenueByDay = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    revenueByDay.push({
      day,
      amount: delivered.filter((o) => String(o.createdAt).slice(0, 10) === day).reduce((sum, o) => sum + o.total, 0)
    });
  }
  return {
    totalOrders: orders.length,
    totalRevenue: Math.round(revenue),
    totalUnits: units,
    totalProducts: products.length,
    totalUsers: users.length,
    averageOrderValue: orders.length ? Math.round(revenue / orders.length) : 0,
    byStatus,
    topProducts,
    revenueByDay
  };
}

module.exports = {
  isSupabase: hasSupabase,
  resetLocal,
  publicUser,
  uid,
  getCategories, createCategory, updateCategory, deleteCategory,
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  findUserByEmail, getUserById, createUser, updateUser, listUsers,
  supabaseSignUp, supabaseSignIn,
  getCart, saveCart, getWishlist, setWishlist,
  createOrder, getOrder, getOrders, listOrders, updateOrder,
  getReviews, addReview, getSalesStats
};
