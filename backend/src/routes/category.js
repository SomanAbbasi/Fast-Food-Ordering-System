const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
// Note: Middleware for auth should be added for create route in production
// const { protect, authorize } = require('../middleware/auth'); 

// Validation rules
const createCategoryValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('type')
    .trim()
    .notEmpty().withMessage('Type is required')
    .isIn(['pizza', 'drink', 'custom']).withMessage('Invalid category type')
];

// Routes
router.post('/create', createCategoryValidation, categoryController.createCategory);
router.get('/all', categoryController.getAllCategories);

module.exports = router;
