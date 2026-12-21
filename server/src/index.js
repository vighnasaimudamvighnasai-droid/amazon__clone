require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: db.isSupabase ? 'supabase' : 'local-json', time: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/shop', require('./routes/shop'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));

// Serve the production React build when it exists.
const clientBuild = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get('*', (req, res) => res.sendFile(path.join(clientBuild, 'index.html')));
}

app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  if (res.headersSent) return next(error);
  res.status(error.status || 500).json({ error: error.message || 'Something went wrong. Please try again.' });
});

module.exports = app;

if (require.main === module) app.listen(PORT, () => {
  console.log(`\n🛒 ShopZone API running at http://localhost:${PORT}`);
  console.log(`   Database mode: ${db.isSupabase ? 'Supabase ☁️' : 'Local JSON (set SUPABASE_URL to connect Supabase)'}`);
  console.log('   Demo accounts: admin@shop.com / admin123  |  user@shop.com / user123\n');
});
