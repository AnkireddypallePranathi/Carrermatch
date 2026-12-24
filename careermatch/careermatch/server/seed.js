// Creates a demo login with sample data: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Application = require('./models/Application');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = 'demo@example.com';
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ name: 'Demo', email, password: await bcrypt.hash('demo12345', 10) });
  await Application.deleteMany({ user: user._id });
  await Application.insertMany([
    ['Sample Company A', 'Frontend Developer', 'Applied', false],
    ['Sample Company B', 'Full Stack Developer', 'Interview', true],
    ['Sample Company C', 'Backend Developer', 'Offer', true],
    ['Sample Company D', 'Web Developer', 'Rejected', false],
  ].map(([company, role, status, reachedInterview]) => ({ user: user._id, company, role, status, reachedInterview })));
  console.log('CareerMatch demo ready: demo@example.com / demo12345');
  await mongoose.disconnect();
})();
