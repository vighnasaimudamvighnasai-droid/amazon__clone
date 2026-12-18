const express = require('express');
const db = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/stats', async (req, res) => {
  try {
    res.json(await db.getSalesStats());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    res.json({ users: await db.listUsers() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/users/:id', async (req, res) => {
  try {
    const role = req.body?.role;
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: 'Role must be "user" or "admin".' });
    const user = await db.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (user.id === req.user.id && role !== 'admin') return res.status(400).json({ error: 'You cannot remove your own admin access.' });
    const updated = await db.updateUser(req.params.id, { role });
    res.json({ user: db.publicUser(updated) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
