const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/copilotController');

// Session management
router.post('/session', ctrl.createSession);
router.post('/session/:sessionId/message', ctrl.getNextStep);

// Validation & submission
router.post('/session/:sessionId/validate', ctrl.validateReport);
router.post('/session/:sessionId/submit', ctrl.submitReport);
router.post('/session/:sessionId/sla-justification', ctrl.submitSlaJustification);

// Handbook reference
router.get('/handbook', ctrl.getAllSections);
router.get('/handbook/:sectionId', ctrl.getHandbookSection);

// Reports & Dashboard
router.get('/reports', ctrl.getReports);
router.patch('/reports/:reportId/status', ctrl.updateReportStatus);
router.get('/dashboard', ctrl.getDashboard);

module.exports = router;
