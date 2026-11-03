const express = require('express');
const { protect } = require('../middleware/auth');
const { isAdmin, isLibrarian } = require('../middleware/roles');
const controller = require('../controllers/workspace.controller');

const router = express.Router();
router.use(protect);
router.get('/today', isLibrarian, controller.today);
router.get('/acquisitions', isLibrarian, controller.listAcquisitions);
router.post('/acquisitions', isLibrarian, controller.createAcquisition);
router.get('/acquisitions/:id', isLibrarian, controller.getAcquisition);
router.patch('/acquisitions/:id', isLibrarian, (req, res, next) => req.body.action === 'approve' ? isAdmin(req, res, next) : next(), controller.transitionAcquisition);
router.post('/acquisitions/:id/receive', isLibrarian, controller.receiveAcquisition);
router.post('/acquisitions/:id/shelve', isLibrarian, controller.shelveAcquisition);
router.get('/reports/run', isAdmin, controller.runReport);
router.get('/reports/views', isAdmin, controller.listReportViews);
router.post('/reports/views', isAdmin, controller.saveReportView);
router.delete('/reports/views/:id', isAdmin, controller.deleteReportView);

module.exports = router;
