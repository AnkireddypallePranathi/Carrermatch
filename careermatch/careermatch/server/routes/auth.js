const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const session = (user) => ({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  name: user.name,
});
// Accept only strings, so nobody can send database operators instead of text
const text = (value) => (typeof value === 'string' ? value.trim() : '');

router.post('/register', async (req, res) => {
  const name = text(req.body?.name);
  const email = text(req.body?.email).toLowerCase();
  const password = text(req.body?.password);
  if (!name || !email || password.length < 8) {
    return res.status(400).json({ message: 'Enter name, email and a password of 8+ characters' });
  }
  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: text(req.body?.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(text(req.body?.password), user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session(user));
});

module.exports = router;
