const express = require('express');
const db = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * Creates an order. Prices are always recalculated on the server from the
 * database so a tampered client payload can never change the amount paid.
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Your cart is empty.' });
    if (!address || String(address.fullName || '').trim().length < 2 || !String(address.line1 || '').trim() || !String(address.city || '').trim() || !String(address.pincode || '').trim()) {
      return res.status(400).json({ error: 'Please complete your delivery address.' });
    }
    if (!/^\d{4,10}$/.test(String(address.pincode).trim())) return res.status(400).json({ error: 'Please enter a valid 4–10 digit PIN/ZIP code.' });
    if (!['Card', 'UPI', 'Cash on Delivery'].includes(paymentMethod)) return res.status(400).json({ error: 'Please choose a payment method.' });

    const orderItems = [];
    for (const item of items) {
      const product = await db.getProduct(item.productId || item.id);
      if (!product) return res.status(400).json({ error: 'One of the products in your cart is no longer available.' });
      const qty = Math.min(10, Math.max(1, Number(item.qty) || 1));
      if (qty > product.stock) return res.status(400).json({ error: `Only ${product.stock} units of ${product.name} are in stock.` });
      orderItems.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        mrp: product.mrp,
        qty
      });
    }

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const mrpTotal = orderItems.reduce((sum, i) => sum + i.mrp * i.qty, 0);
    const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
    const discount = mrpTotal - subtotal;
    const total = subtotal + shipping;

    const order = {
      id: `ORD${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`,
      userId: req.user.id,
      userName: req.user.name,
      items: orderItems,
      address: {
        fullName: String(address.fullName).trim(),
        line1: String(address.line1).trim(),
        line2: String(address.line2 || '').trim(),
        city: String(address.city).trim(),
        state: String(address.state || '').trim(),
        pincode: String(address.pincode).trim(),
        phone: String(address.phone || '').trim()
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pay on delivery' : 'Paid (demo)',
      transactionId: paymentMethod === 'Cash on Delivery' ? 'COD' : `DEMO-${Date.now()}`,
      subtotal,
      shipping,
      discount,
      total,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    const created = await db.createOrder(order);
    // Reduce stock levels after a successful order.
    for (const item of orderItems) {
      const product = await db.getProduct(item.productId);
      if (product) await db.updateProduct(item.productId, { stock: Math.max(0, product.stock - item.qty) });
    }
    return res.status(201).json({ order: created });
  } catch (error) {
    console.error('order:', error.message);
    return res.status(500).json({ error: error.message || 'Could not place your order.' });
  }
});

router.get('/mine', authenticate, async (req, res) => {
  try {
    res.json({ orders: await db.getOrders(req.user.id) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await db.getOrder(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (order.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'You do not have access to this order.' });
    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ------------------------------ Admin -------------------------------- */
router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  try {
    res.json({ orders: await db.listOrders() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const status = String(req.body?.status || '');
    if (!['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid order status.' });
    const order = await db.updateOrder(req.params.id, { status });
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
