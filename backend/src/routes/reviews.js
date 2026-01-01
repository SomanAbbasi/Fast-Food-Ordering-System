const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createReview,
  getFoodItemReviews,
  getApprovedReviews,
  getAllReviews,
  getReviewAnalytics,
  updateReviewStatus,
  replyToReview,
  deleteReview
} = require('../controllers/reviewController');

// Public routes
router.get('/food/:foodId', getFoodItemReviews);
router.get('/approved', getApprovedReviews);

// Protected routes (User)
router.post('/', protect, createReview);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAllReviews);
router.get('/admin/analytics', protect, authorize('admin'), getReviewAnalytics);
router.put('/admin/:id/status', protect, authorize('admin'), updateReviewStatus);
router.put('/admin/:id/reply', protect, authorize('admin'), replyToReview);
router.delete('/admin/:id', protect, authorize('admin'), deleteReview);

module.exports = router;
