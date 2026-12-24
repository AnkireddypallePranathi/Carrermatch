const mongoose = require('mongoose');

// Files are kept in the database, because free hosts erase local disk files
module.exports = mongoose.model('Resume', new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, unique: true },
  data: { type: Buffer, required: true },
}));
