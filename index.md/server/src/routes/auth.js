const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticate, signToken } = require('../middleware/auth');

const router = express.Router();
const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ''));

function respond(res, user, status = 200) {
  const safe = db.publicUser(user);
  return res.status(status).json({ user: safe, token: signToken(safe) });
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || String(name).trim().length < 2) return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    if (!emailOk(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    if (!password || String(password).length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

    const existing = await db.findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });

    let user;
    if (db.isSupabase) {
      const authUser = await db.supabaseSignUp(String(email).toLowerCase(), password, name.trim());
      user = await db.createUser({
        id: authUser.id,
        name: name.trim(),
        email,
        passwordHash: 'supabase-managed',
        role: 'user'
      });
    } else {
      user = await db.createUser({
        name: name.trim(),
        email,
        passwordHash: bcrypt.hashSync(password, 10),
        role: 'user'
      });
    }
    return respond(res, user, 201);
  } catch (error) {
    console.error('register:', error.message);
    return res.status(500).json({ error: error.message || 'Could not create your account. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!emailOk(email) || !password) return res.status(400).json({ error: 'Please enter a valid email and password.' });

    let user;
    if (db.isSupabase) {
      const authUser = await db.supabaseSignIn(String(email).toLowerCase(), password);
      user = await db.getUserById(authUser.id);
      if (!user) {
        user = await db.createUser({
          id: authUser.id,
          name: authUser.user_metadata?.name || String(email).split('@')[0],
          email,
          passwordHash: 'supabase-managed',
          role: 'user'
        });
      }
    } else {
      user = await db.findUserByEmail(email);
      if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
        return res.status(401).json({ error: 'Incorrect email or password.' });
      }
    }
    return respond(res, user);
  } catch (error) {
    console.error('login:', error.message);
    const message = db.isSupabase && /invalid login/i.test(error.message) ? 'Incorrect email or password.' : error.message;
    return res.status(401).json({ error: message || 'Could not sign in.' });
  }
});

router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));

router.put('/me', authenticate, async (req, res) => {
  try {
    const { name, phone, address } = req.body || {};
    if (name !== undefined && String(name).trim().length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    const patch = {};
    if (name !== undefined) patch.name = String(name).trim();
    if (phone !== undefined) patch.phone = String(phone).trim();
    if (address !== undefined) patch.address = String(address).trim();
    const updated = await db.updateUser(req.user.id, patch);
    return res.json({ user: db.publicUser(updated) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
