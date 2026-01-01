const express = require('express');
const router = express.Router();
const {
  getCategories,
  getFoodItems,
  getFoodItem,
  searchFoodItems,
  getPopularItems
} = require('../controllers/menuController');
const { optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/categories', getCategories);
router.get('/items', getFoodItems);
router.get('/items/:id', getFoodItem);
router.get('/search', searchFoodItems);
router.get('/popular', getPopularItems);

module.exports = router;