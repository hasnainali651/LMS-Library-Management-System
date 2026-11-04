const mongoose = require('mongoose');
const { createHash } = require('crypto');
const Acquisition = require('../models/Acquisition');
const Book = require('../models/Book');
const Copy = require('../models/Copy');
const ApiError = require('../utils/ApiError');
const validate = require('../utils/workspaceValidation');
const { runAtomic, lockBook } = require('./circulationService');

const atomic = async (operation) => {
  try {
    return await runAtomic(operation);
  } catch (error) {
    if (error.name === 'VersionError') throw new ApiError(409, 'Acquisition changed. Refresh and retry.');
    throw error;
  }
};

const transitionAllowed = (action, status) => action === 'approve' ? status === 'requested'
  : action === 'order' ? status === 'approved' : !['completed', 'cancelled'].includes(status);

const assertReceiptAllowed = (status, receivedQuantity, quantity, orderedQuantity) => {
  if (!['ordered', 'partially_received'].includes(status)) throw new ApiError(409, 'Only ordered or partially received acquisitions can receive copies.');
  if (receivedQuantity + quantity > orderedQuantity) throw new ApiError(409, 'Receipt exceeds the remaining ordered quantity.');
};

const receiptFingerprint = (values, bookId) => {
  const { bookId: ignoredBookId, ...receiptValues } = values;
  return createHash('sha256').update(JSON.stringify({ ...receiptValues, bookId })).digest('hex');
};

const detail = async (id, session = null) => {
  validate.objectId(String(id));
  const acquisition = await Acquisition.findById(id).session(session)
    .populate('book', 'title isbn authors coverImage totalCopies availableCopies')
    .populate('requestedBy approvedBy orderedBy cancelledBy', 'name email')
    .populate('receipts.receivedBy history.actor', 'name email').lean();
  if (!acquisition) throw new ApiError(404, 'Acquisition not found.');
  if (acquisition.status === 'partially_received') acquisition.status = 'partial';
  acquisition.copies = await Copy.find({ acquisition: id }).session(session).sort({ createdAt: 1, _id: 1 }).lean();
  // The fingerprint is an internal retry guard, not part of the public receipt.
  for (const receipt of acquisition.receipts) delete receipt.fingerprint;
  return acquisition;
};

const list = async (query) => {
  const { page, limit, skip } = validate.pagination(query);
  const filter = {};
  if (query.status !== undefined && query.status !== '') {
    const status = query.status === 'partial' ? 'partially_received' : query.status;
    if (!Acquisition.STATUSES.includes(status)) throw new ApiError(400, 'Invalid acquisition status.');
    filter.status = status;
  }
  if (query.search !== undefined) {
    const search = validate.text(query.search, 'search', { max: 200 });
    if (search) {
      const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = ['title', 'isbn', 'supplier', 'orderReference'].map((field) => ({ [field]: pattern }));
    }
  }
  const [docs, totalDocs] = await Promise.all([
    Acquisition.find(filter).select('-receipts -history').populate('book', 'title isbn coverImage')
      .populate('requestedBy', 'name email').sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Acquisition.countDocuments(filter),
  ]);
  for (const acquisition of docs) {
    if (acquisition.status === 'partially_received') acquisition.status = 'partial';
  }
  return { docs, totalDocs, totalPages: Math.ceil(totalDocs / limit), page };
};

const create = async (input, actor) => {
  const values = {
    title: validate.text(input.title, 'title', { required: true, max: 500 }),
    isbn: validate.text(input.isbn, 'isbn', { required: true, max: 32 }).toUpperCase(),
    quantity: validate.integer(input.quantity, 'quantity', 1, 1000),
    estimatedUnitCost: validate.money(input.estimatedUnitCost, 'estimatedUnitCost'),
    supplier: validate.text(input.supplier, 'supplier', { max: 300 }),
    notes: validate.text(input.notes, 'notes'),
    requestedBy: actor._id,
  };
  if (values.isbn && !/^(\d{9}[\dX]|\d{13})$/.test(values.isbn.replace(/[- ]/g, ''))) throw new ApiError(400, 'ISBN must be 10 or 13 digits.');
  if (input.book !== undefined && input.book !== '') values.book = validate.objectId(input.book, 'book');
  return atomic(async (session) => {
    if (!values.book && values.isbn) {
      const linkedBook = await Book.findOne({ isbn: values.isbn.replace(/[- ]/g, ''), isActive: true }).select('_id').session(session).lean();
      if (linkedBook) values.book = linkedBook._id;
    }
    if (values.book && !await Book.exists({ _id: values.book, isActive: true }).session(session)) throw new ApiError(404, 'Active catalog book not found.');
    const [acquisition] = await Acquisition.create([{
      ...values, history: [{ action: 'request', actor: actor._id, at: new Date(), notes: values.notes }],
    }], { session });
    return detail(acquisition._id, session);
  });
};

const transition = async (id, input, actor) => {
  validate.objectId(id);
  if (!['approve', 'order', 'cancel'].includes(input.action)) throw new ApiError(400, 'Invalid acquisition action.');
  if (input.action === 'approve' && actor.role !== 'admin') throw new ApiError(403, 'Only administrators can approve acquisitions.');
  const notes = validate.text(input.notes, 'notes');
  const orderReference = validate.text(input.orderReference, 'orderReference', { max: 200 });
  return atomic(async (session) => {
    const acquisition = await Acquisition.findById(id).session(session);
    if (!acquisition) throw new ApiError(404, 'Acquisition not found.');
    const target = { approve: 'approved', order: 'ordered', cancel: 'cancelled' }[input.action];
    if (acquisition.status === target) {
      if (input.action === 'order' && orderReference && orderReference !== acquisition.orderReference) throw new ApiError(409, 'Order already recorded with a different reference.');
      return detail(id, session);
    }
    if (!transitionAllowed(input.action, acquisition.status)) throw new ApiError(409, `Cannot ${input.action} an acquisition in ${acquisition.status} status.`);
    const now = new Date();
    acquisition.status = target;
    const prefix = { approve: 'approved', order: 'ordered', cancel: 'cancelled' }[input.action];
    acquisition[`${prefix}By`] = actor._id;
    acquisition[`${prefix}At`] = now;
    if (input.action === 'order') acquisition.orderReference = orderReference;
    acquisition.history.push({ action: input.action, actor: actor._id, at: now, notes: input.action === 'cancel'
      ? `${notes}${notes ? ' ' : ''}Unreceived quantity cancelled; existing receipts and copies retained.` : notes });
    await acquisition.save({ session });
    return detail(id, session);
  });
};

const receiptInput = (input) => {
  const value = {
    quantity: validate.integer(input.quantity, 'quantity', 1, 1000),
    unitCost: validate.money(input.unitCost, 'unitCost'),
    shelfLocation: validate.text(input.shelfLocation, 'shelfLocation', { required: true, max: 200 }),
    condition: input.condition === undefined ? 'new' : input.condition,
    notes: validate.text(input.notes, 'notes'),
    requestId: validate.text(input.requestId, 'requestId', { required: true, max: 100 }),
  };
  if (!['new', 'good', 'fair', 'poor', 'damaged'].includes(value.condition)) throw new ApiError(400, 'Invalid copy condition.');
  if (input.bookId !== undefined) value.bookId = validate.objectId(input.bookId, 'bookId');
  return value;
};

const receive = async (id, input, actor) => {
  validate.objectId(id);
  const values = receiptInput(input);
  return atomic(async (session) => {
    const acquisition = await Acquisition.findById(id).session(session);
    if (!acquisition) throw new ApiError(404, 'Acquisition not found.');
    if (acquisition.book && values.bookId && String(acquisition.book) !== values.bookId) throw new ApiError(409, 'Acquisition is already linked to a different catalog book.');
    const bookId = values.bookId || acquisition.book?.toString();
    if (!bookId) throw new ApiError(400, 'Link an existing catalog book using bookId before receiving.');
    const fingerprint = receiptFingerprint(values, bookId);
    const existing = acquisition.receipts.find((receipt) => receipt.requestId === values.requestId);
    if (existing) {
      if (existing.fingerprint !== fingerprint) throw new ApiError(409, 'requestId was already used with different receipt details.');
      return detail(id, session);
    }
    assertReceiptAllowed(acquisition.status, acquisition.receivedQuantity, values.quantity, acquisition.quantity);
    const book = await lockBook(bookId, session);
    if (!book.isActive) throw new ApiError(409, 'Cannot receive against an inactive catalog book.');
    const now = new Date();
    const copies = Array.from({ length: values.quantity }, () => {
      const copyId = new mongoose.Types.ObjectId();
      // Keep the catalog barcode prefix; an ObjectId suffix avoids count-based collisions.
      const copyNumber = `${book.isbn}-ACQ-${copyId}`;
      return { _id: copyId, book: book._id, acquisition: acquisition._id, copyNumber, barcode: `BC-${copyNumber}`,
        status: 'processing', condition: values.condition, shelfLocation: values.shelfLocation,
        purchasePrice: values.unitCost, purchaseDate: now, addedBy: actor._id };
    });
    await Copy.insertMany(copies, { session });
    await Book.updateOne({ _id: book._id }, { $inc: { totalCopies: values.quantity } }, { session });
    acquisition.book = book._id;
    acquisition.receivedQuantity += values.quantity;
    acquisition.status = acquisition.receivedQuantity === acquisition.quantity ? 'received' : 'partially_received';
    acquisition.receipts.push({ ...values, fingerprint, receivedBy: actor._id, receivedAt: now, copies: copies.map((copy) => copy._id) });
    acquisition.history.push({ action: 'receive', actor: actor._id, at: now, quantity: values.quantity, notes: values.notes, copyIds: copies.map((copy) => copy._id) });
    await acquisition.save({ session });
    return detail(id, session);
  });
};

const shelve = async (id, input, actor) => {
  validate.objectId(id);
  if (!Array.isArray(input.copyIds) || !input.copyIds.length || input.copyIds.length > 1000) throw new ApiError(400, 'copyIds must contain between 1 and 1000 copy IDs.');
  const copyIds = input.copyIds.map((copyId) => validate.objectId(copyId, 'copyId'));
  if (new Set(copyIds).size !== copyIds.length) throw new ApiError(400, 'copyIds must not contain duplicates.');
  return atomic(async (session) => {
    const acquisition = await Acquisition.findById(id).session(session);
    if (!acquisition) throw new ApiError(404, 'Acquisition not found.');
    const receivedIds = new Set(acquisition.receipts.flatMap((receipt) => receipt.copies.map(String)));
    const shelvedIds = new Set(acquisition.receipts.flatMap((receipt) => receipt.shelvedCopyIds.map(String)));
    if (copyIds.some((copyId) => !receivedIds.has(copyId))) throw new ApiError(409, 'Every copy must belong to a receipt for this acquisition.');
    const pendingIds = copyIds.filter((copyId) => !shelvedIds.has(copyId));
    // A retried shelving request must never reopen a copy subsequently issued or held.
    if (!pendingIds.length) return detail(id, session);
    if (!['partially_received', 'received', 'cancelled'].includes(acquisition.status)) throw new ApiError(409, 'Acquisition has no copies eligible for shelving.');
    const book = await lockBook(acquisition.book, session);
    if (!book.isActive) throw new ApiError(409, 'Cannot shelve an inactive catalog book.');
    const result = await Copy.updateMany({
      _id: { $in: pendingIds }, acquisition: acquisition._id, book: acquisition.book,
      status: 'processing', condition: { $ne: 'damaged' },
    }, { $set: { status: 'available' } }, { session, runValidators: true });
    if (result.modifiedCount !== pendingIds.length) throw new ApiError(409, 'Only undamaged processing copies can be shelved; a copy state changed.');
    await Book.updateOne({ _id: acquisition.book }, { $inc: { availableCopies: pendingIds.length } }, { session });
    const pending = new Set(pendingIds);
    for (const receipt of acquisition.receipts) {
      receipt.shelvedCopyIds.push(...receipt.copies.filter((copyId) => pending.has(String(copyId))));
    }
    acquisition.shelvedQuantity += pendingIds.length;
    if (acquisition.status !== 'cancelled' && acquisition.shelvedQuantity === acquisition.quantity) acquisition.status = 'completed';
    acquisition.history.push({ action: 'shelve', actor: actor._id, at: new Date(), quantity: pendingIds.length, copyIds: pendingIds });
    await acquisition.save({ session });
    return detail(id, session);
  });
};

module.exports = { list, detail, create, transition, receive, shelve, transitionAllowed, assertReceiptAllowed, receiptInput, receiptFingerprint };
