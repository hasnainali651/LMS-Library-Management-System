const { DateTime } = require('luxon');
const Transaction = require('../models/Transaction');
const Reservation = require('../models/Reservation');
const acquisitions = require('../services/workspaceAcquisitionService');
const reports = require('../services/workspaceReportService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const populateLoan = (query) => query.populate('member', 'name email memberId')
  .populate('book', 'title isbn authors coverImage').populate('copy', 'barcode copyNumber shelfLocation');

const today = asyncHandler(async (req, res) => {
  const asOf = new Date();
  const timezone = reports.timezone();
  const start = DateTime.fromJSDate(asOf, { zone: timezone }).startOf('day').toJSDate();
  const overdueFilter = { status: { $in: ['active', 'overdue'] }, dueDate: { $lt: asOf } };
  const readyFilter = { status: 'ready', expiresAt: { $gt: asOf } };
  const [issuedToday, returnedToday, overdueCount, readyHolds, pendingHolds, recentTransactions, overdue, holds] = await Promise.all([
    Transaction.countDocuments({ issueDate: { $gte: start, $lte: asOf } }),
    Transaction.countDocuments({ status: 'returned', returnDate: { $gte: start, $lte: asOf } }),
    Transaction.countDocuments(overdueFilter),
    Reservation.countDocuments(readyFilter),
    Reservation.countDocuments({ status: 'pending' }),
    populateLoan(Transaction.find().sort({ updatedAt: -1, _id: -1 }).limit(10)).lean(),
    populateLoan(Transaction.find(overdueFilter).sort({ dueDate: 1, _id: 1 }).limit(5)).lean(),
    Reservation.find(readyFilter).sort({ expiresAt: 1, _id: 1 }).limit(5)
      .populate('member', 'name email memberId').populate('book', 'title isbn coverImage')
      .populate('assignedCopy', 'barcode copyNumber shelfLocation').lean(),
  ]);
  res.status(200).json(new ApiResponse(200, { asOf, timezone, issuedToday, returnedToday, overdueCount, readyHolds, pendingHolds, recentTransactions, overdue, holds }));
});

const respond = (handler, status = 200) => asyncHandler(async (req, res) => res.status(status).json(new ApiResponse(status, await handler(req))));

module.exports = {
  today,
  listAcquisitions: respond((req) => acquisitions.list(req.query)),
  createAcquisition: respond((req) => acquisitions.create(req.body, req.user), 201),
  getAcquisition: respond((req) => acquisitions.detail(req.params.id)),
  transitionAcquisition: respond((req) => acquisitions.transition(req.params.id, req.body, req.user)),
  receiveAcquisition: respond((req) => acquisitions.receive(req.params.id, req.body, req.user)),
  shelveAcquisition: respond((req) => acquisitions.shelve(req.params.id, req.body, req.user)),
  runReport: respond((req) => reports.run(req.query)),
  listReportViews: respond((req) => reports.listViews(req.user)),
  saveReportView: respond((req) => reports.saveView(req.body, req.user), 201),
  deleteReportView: respond((req) => reports.deleteView(req.params.id, req.user)),
};
