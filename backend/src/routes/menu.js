const express = require('express');
const router = express.Router();
const {
  getCategories,
  getFoodItems,
  getFoodItem,
  searchFoodItems,
  getPopularItems,
  getPublicSettings
} = require('../controllers/menuController');
const { optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/categories', getCategories);
router.get('/items', getFoodItems);
router.get('/items/:id', getFoodItem);
router.get('/search', searchFoodItems);
router.get('/popular', getPopularItems);
router.get('/settings', getPublicSettings);

module.exports = router;