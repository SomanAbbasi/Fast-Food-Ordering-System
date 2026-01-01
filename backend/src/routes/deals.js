const express = require('express');
const router = express.Router();
const {
  getDeals,
  getAllDeals,
  createDeal,
  updateDeal,
  deleteDeal
} = require('../controllers/dealController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.route('/')
  .get(getDeals)
  .post(protect, authorize('admin'), upload.single('image'), createDeal);

router.route('/admin')
  .get(protect, authorize('admin'), getAllDeals);

router.route('/:id')
  .put(protect, authorize('admin'), upload.single('image'), updateDeal)
  .delete(protect, authorize('admin'), deleteDeal);

module.exports = router;
