const express = require('express');
const db = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/* ---------------------------- Categories ---------------------------- */
router.get('/categories', async (req, res) => {
  try {
    res.json({ categories: await db.getCategories() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/categories', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id, name, icon, color, description } = req.body || {};
    if (!name || String(name).trim().length < 2) return res.status(400).json({ error: 'Category name is required.' });
    const slug = String(id || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existing = await db.getCategories();
    if (existing.some((c) => c.id === slug)) return res.status(409).json({ error: 'A category with this name already exists.' });
    const category = await db.createCategory({ id: slug, name: String(name).trim(), icon: icon || '🛍️', color: color || '#e5e7eb', description: description || '' });
    res.status(201).json({ category });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/categories/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, icon, color, description } = req.body || {};
    if (!name || String(name).trim().length < 2) return res.status(400).json({ error: 'Category name is required.' });
    const category = await db.updateCategory(req.params.id, { name: String(name).trim(), icon, color, description });
    if (!category) return res.status(404).json({ error: 'Category not found.' });
    res.json({ category });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/categories/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const products = await db.getProducts({ category: req.params.id });
    if (products.length) return res.status(400).json({ error: `This category still has ${products.length} products. Move or delete them first.` });
    await db.deleteCategory(req.params.id);
    res.json({ message: 'Category deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ------------------------------- Cart -------------------------------- */
router.get('/cart', authenticate, async (req, res) => {
  try {
    res.json({ items: await db.getCart(req.user.id) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/cart', authenticate, async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : null;
    if (!items) return res.status(400).json({ error: 'Invalid cart payload.' });
    const clean = [];
    for (const item of items) {
      const product = await db.getProduct(item.productId || item.id);
      if (!product) continue;
      const qty = Math.max(1, Math.min(10, Number(item.qty) || 1));
      clean.push({ productId: product.id, qty, price: product.price, name: product.name, image: product.image });
    }
    await db.saveCart(req.user.id, clean);
    res.json({ items: clean });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ---------------------------- Wishlist ------------------------------- */
router.get('/wishlist', authenticate, async (req, res) => {
  try {
    res.json({ ids: await db.getWishlist(req.user.id) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/wishlist', authenticate, async (req, res) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : null;
    if (!ids) return res.status(400).json({ error: 'Invalid wishlist payload.' });
    const saved = await db.setWishlist(req.user.id, [...new Set(ids)]);
    res.json({ ids: saved });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
