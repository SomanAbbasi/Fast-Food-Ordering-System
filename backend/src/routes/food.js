const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const foodController = require('../controllers/foodController');
const multer = require('multer');
const path = require('path');

// Configure multer for temporary storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/') // Ensure this directory exists
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname))
  }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Not an image! Please upload an image.'), false);
        }
    }
});

// Validation rules
const createFoodValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('categoryId').notEmpty().withMessage('Category ID is required'),
  body('basePrice').isNumeric().withMessage('Base price must be a number'),
  body('prepTime').isNumeric().withMessage('Prep time must be a number')
];

// Routes
router.post('/food/create', upload.single('image'), createFoodValidation, foodController.createFoodItem);

module.exports = router;
