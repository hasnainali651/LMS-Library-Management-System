const mongoose = require('mongoose');
const ref = (model, required = false) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required });
const statuses = ['requested', 'approved', 'ordered', 'partially_received', 'received', 'completed', 'cancelled'];

const receiptSchema = new mongoose.Schema({
  requestId: { type: String, required: true, maxlength: 100 },
  fingerprint: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitCost: { type: Number, required: true, min: 0 },
  shelfLocation: { type: String, required: true },
  condition: { type: String, required: true },
  notes: { type: String, default: '' },
  receivedBy: ref('User', true),
  receivedAt: { type: Date, required: true },
  copies: [ref('Copy')],
  shelvedCopyIds: [ref('Copy')],
});

const historySchema = new mongoose.Schema({
  action: { type: String, required: true },
  actor: ref('User', true),
  at: { type: Date, required: true },
  notes: { type: String, default: '' },
  quantity: Number,
  copyIds: [ref('Copy')],
}, { _id: false });

const acquisitionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 500 },
  isbn: { type: String, trim: true, default: '', maxlength: 32 },
  book: ref('Book'),
  quantity: { type: Number, required: true, min: 1, max: 1000 },
  estimatedUnitCost: { type: Number, required: true, min: 0 },
  supplier: { type: String, default: '', maxlength: 300 },
  notes: { type: String, default: '', maxlength: 2000 },
  status: { type: String, enum: statuses, default: 'requested', index: true },
  requestedBy: ref('User', true),
  approvedBy: ref('User'),
  approvedAt: Date,
  orderedBy: ref('User'),
  orderedAt: Date,
  orderReference: { type: String, default: '', maxlength: 200 },
  cancelledBy: ref('User'),
  cancelledAt: Date,
  receivedQuantity: { type: Number, default: 0, min: 0 },
  shelvedQuantity: { type: Number, default: 0, min: 0 },
  receipts: [receiptSchema],
  history: [historySchema],
}, { timestamps: true, optimisticConcurrency: true });

acquisitionSchema.index({ createdAt: -1, _id: -1 });
acquisitionSchema.index({ status: 1, createdAt: -1 });
const Acquisition = mongoose.model('Acquisition', acquisitionSchema);
Acquisition.STATUSES = statuses;
module.exports = Acquisition;
