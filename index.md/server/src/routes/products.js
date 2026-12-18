const express = require('express');
const db = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const products = await db.getProducts(req.query);
    res.json({ products, count: products.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/reviews', async (req, res) => {
  try {
    res.json({ reviews: await db.getReviews(req.params.id) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/reviews', authenticate, async (req, res) => {
  try {
    const product = await db.getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    const { rating, title, comment } = req.body || {};
    const value = Number(rating);
    if (!Number.isInteger(value) || value < 1 || value > 5) return res.status(400).json({ error: 'Please select a rating between 1 and 5 stars.' });
    if (!comment || String(comment).trim().length < 5) return res.status(400).json({ error: 'Please write a review of at least 5 characters.' });

    const existing = (await db.getReviews(product.id)).find((r) => r.userId === req.user.id);
    if (existing) return res.status(409).json({ error: 'You have already reviewed this product. Thanks for your feedback!' });

    const review = await db.addReview({
      id: db.uid('rev'),
      productId: product.id,
      userId: req.user.id,
      userName: req.user.name,
      rating: value,
      title: String(title || '').trim() || 'My review',
      comment: String(comment).trim(),
      createdAt: new Date().toISOString()
    });
    res.status(201).json({ review });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await db.getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name || String(body.name).trim().length < 3) return res.status(400).json({ error: 'Product name is required (3+ characters).' });
    if (!body.image || !/^https?:\/\//i.test(body.image)) return res.status(400).json({ error: 'Please provide a valid image URL starting with http(s).' });
    const price = Number(body.price);
    const mrp = Number(body.mrp);
    if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ error: 'Price must be a positive number.' });
    if (!Number.isFinite(mrp) || mrp < price) return res.status(400).json({ error: 'MRP must be greater than or equal to the selling price.' });
    if (!body.categoryId) return res.status(400).json({ error: 'Please choose a category.' });
    const category = (await db.getCategories()).find((c) => c.id === body.categoryId);
    const product = await db.createProduct({
      ...body,
      name: String(body.name).trim(),
      description: String(body.description || ''),
      category: category ? category.name : body.categoryId,
      price,
      mrp,
      stock: Math.max(0, Number(body.stock) || 0)
    });
    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const current = await db.getProduct(req.params.id);
    if (!current) return res.status(404).json({ error: 'Product not found.' });
    const body = { ...req.body };
    if (body.price !== undefined && (!Number.isFinite(Number(body.price)) || Number(body.price) <= 0)) return res.status(400).json({ error: 'Price must be positive.' });
    if (body.mrp !== undefined && Number(body.mrp) < Number(body.price ?? current.price)) return res.status(400).json({ error: 'MRP cannot be lower than price.' });
    if (body.image !== undefined && !/^https?:\/\//i.test(body.image)) return res.status(400).json({ error: 'Invalid image URL.' });
    if (body.categoryId) {
      const category = (await db.getCategories()).find((c) => c.id === body.categoryId);
      if (category) body.category = category.name;
    }
    const product = await db.updateProduct(current.id, body);
    res.json({ product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const product = await db.getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    await db.deleteProduct(product.id);
    res.json({ message: 'Product deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
