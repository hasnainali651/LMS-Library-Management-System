const mongoose = require('mongoose');

const reportViewSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  metric: { type: String, required: true, enum: ['loans', 'returns', 'overdue', 'fines'] },
  groupBy: { type: String, required: true, enum: ['day', 'month', 'category'] },
  from: { type: String, required: true },
  to: { type: String, required: true },
  compare: { type: Boolean, default: false },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  visibility: { type: String, enum: ['private', 'staff'], default: 'private' },
}, { timestamps: true });

reportViewSchema.index({ visibility: 1, createdAt: -1 });
module.exports = mongoose.model('ReportView', reportViewSchema);
