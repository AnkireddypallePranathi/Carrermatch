const mongoose = require('mongoose');

module.exports = mongoose.model('Application', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Applied', 'Interview', 'Offer', 'Rejected'], default: 'Applied' },
  dateApplied: { type: Date, default: Date.now },
  jobLink: { type: String, trim: true },
  notes: { type: String, trim: true },
  followUpDate: { type: Date },
  reminderSent: { type: Boolean, default: false },
  reachedInterview: { type: Boolean, default: false }, // stays true even if rejected later
  resumeName: { type: String },
}, { timestamps: true }));
