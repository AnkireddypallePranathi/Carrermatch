const mongoose = require('mongoose');

module.exports = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // stores the hash only
  skills: [String], // found in the resume; the file itself is not saved
  analysedAt: Date,
}, { timestamps: true }));
