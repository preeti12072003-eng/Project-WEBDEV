const express = require('express');
const {
  createComplaint,
  getMyComplaints,
  getFeedbackReceived,
  getAllComplaints,
  resolveComplaint,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// Donors and receivers
router.post('/', authorize('donor', 'receiver'), createComplaint);
router.get('/mine', authorize('donor', 'receiver'), getMyComplaints);

// Donors see the feedback receivers gave them
router.get('/feedback-received', authorize('donor'), getFeedbackReceived);

// Admin
router.get('/', authorize('admin'), getAllComplaints);
router.patch('/:id/resolve', authorize('admin'), resolveComplaint);

module.exports = router;