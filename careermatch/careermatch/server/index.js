require('dotenv').config();
const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // needed behind a hosting provider's proxy
app.use(helmet()); // security headers
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ ok: true })); // used by the host

const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max, message: { message: 'Too many tries. Please wait 15 minutes.' } });
app.use('/api/auth', limit(30));
app.use(/^\/api\/applications\/[^/]+\/match/, limit(10));
app.use('/api/recommend', limit(20), require('./routes/recommend'));
app.use('/api/openings', limit(60), require('./routes/openings'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/applications', require('./routes/applications'));

// In production, this server also serves the built React app
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));

// Express 5 sends errors from async routes here
app.use((err, req, res, next) => {
  if (err.name === 'MulterError') return res.status(400).json({ message: 'Resume must be 2 MB or smaller' });
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: 'Please check the values you entered' });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  console.error(err);
  res.status(err.status || 500).json({ message: err.expose ? err.message : 'Something went wrong' });
});

mongoose.connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    require('./services/reminders').start();
  })
  .catch((err) => { console.error('Database connection failed:', err.message); process.exit(1); });
