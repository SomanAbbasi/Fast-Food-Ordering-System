const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getSalesAnalytics,
  getUsers,
  toggleUserBlock,
  getUserDetails,
  getUserOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  createCategory,
  updateCategory,
  deleteCategory,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getAllFoodItems,
  softDeleteOrder,
  restoreOrder,
  permanentlyDeleteOrder,
  bulkDeleteOrders,
  deleteAllTrash,
  deleteOrdersByDate,
  getSettings,
  updateSettings,
  getNotificationCount
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { upload, compressAfterUpload } = require('../middleware/upload');
const { handleValidationErrors } = require('../middleware/validation');
const { body } = require('express-validator');

// Validation rules
const categoryValidation = [
  body('name')
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ max: 50 })
    .withMessage('Category name cannot exceed 50 characters'),
  body('description')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Description cannot exceed 200 characters'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer')
];

const foodItemValidation = [
  body('name')
    .notEmpty()
    .withMessage('Food item name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters'),
  body('basePrice')
    .isFloat({ min: 0 })
    .withMessage('Base Price must be a positive number'),
  // Frontend + FoodItem schema use `category`.
  // Keep backward compatibility with older clients that send `categoryId`.
  body('category')
    .custom((value, { req }) => {
      const raw = value || req.body.categoryId
      if (!raw) throw new Error('Valid category ID is required')

      // Basic ObjectId validation without importing mongoose here.
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(String(raw))
      if (!isObjectId) throw new Error('Valid category ID is required')

      // Normalize so controllers/models always see `category`
      req.body.category = String(raw)
      return true
    }),
  body('prepTime')
    .optional()
    .isInt({ min: 0, max: 120 })
    .withMessage('Preparation time must be between 0 and 120 minutes'),
  body('isVegetarian')
    .optional()
    .isBoolean()
    .withMessage('isVegetarian must be a boolean'),
  body('isSpicy')
    .optional()
    .isBoolean()
    .withMessage('isSpicy must be a boolean')
];

const orderStatusValidation = [
  body('status')
    .isIn(['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'])
    .withMessage('Invalid order status')
];

// Apply admin authorization to all routes
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Analytics
router.get('/analytics/sales', getSalesAnalytics);

// Notifications
router.get('/notifications/count', getNotificationCount);

// User management
router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);
router.get('/users/:id/orders', getUserOrders);
router.put('/users/:id/toggle-block', toggleUserBlock);

// Order management
router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', orderStatusValidation, handleValidationErrors, updateOrderStatus);
router.put('/orders/:id/delete', softDeleteOrder);
router.put('/orders/:id/restore', restoreOrder);
router.delete('/orders/:id/permanent', permanentlyDeleteOrder);

// Bulk order management
router.post('/orders/bulk-delete', bulkDeleteOrders);
router.delete('/orders/trash/all', deleteAllTrash);
router.delete('/orders/trash/by-date', deleteOrdersByDate);

// Settings management
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Category management
router.post('/categories', upload.single('image'), compressAfterUpload, categoryValidation, handleValidationErrors, createCategory);
router.put('/categories/:id', upload.single('image'), compressAfterUpload, categoryValidation, handleValidationErrors, updateCategory);
router.delete('/categories/:id', deleteCategory);

// Food item management
router.post('/food-items', upload.array('images', 5), compressAfterUpload, (req, res, next) => {
  // Fix for boolean fields coming as strings from FormData
  if (req.body.isVegetarian === 'true') req.body.isVegetarian = true;
  if (req.body.isVegetarian === 'false') req.body.isVegetarian = false;
  if (req.body.isSpicy === 'true') req.body.isSpicy = true;
  if (req.body.isSpicy === 'false') req.body.isSpicy = false;
  if (req.body.isAvailable === 'true') req.body.isAvailable = true;
  if (req.body.isAvailable === 'false') req.body.isAvailable = false;
  if (req.body.isDeal === 'true') req.body.isDeal = true;
  if (req.body.isDeal === 'false') req.body.isDeal = false;
  if (req.body.isNewArrival === 'true') req.body.isNewArrival = true;
  if (req.body.isNewArrival === 'false') req.body.isNewArrival = false;
  next();
}, foodItemValidation, handleValidationErrors, createFoodItem);

router.put('/food-items/:id', upload.array('images', 5), compressAfterUpload, (req, res, next) => {
  // Fix for boolean fields coming as strings from FormData
  if (req.body.isVegetarian === 'true') req.body.isVegetarian = true;
  if (req.body.isVegetarian === 'false') req.body.isVegetarian = false;
  if (req.body.isSpicy === 'true') req.body.isSpicy = true;
  if (req.body.isSpicy === 'false') req.body.isSpicy = false;
  if (req.body.isAvailable === 'true') req.body.isAvailable = true;
  if (req.body.isAvailable === 'false') req.body.isAvailable = false;
  if (req.body.isDeal === 'true') req.body.isDeal = true;
  if (req.body.isDeal === 'false') req.body.isDeal = false;
  if (req.body.isNewArrival === 'true') req.body.isNewArrival = true;
  if (req.body.isNewArrival === 'false') req.body.isNewArrival = false;
  next();
}, foodItemValidation, handleValidationErrors, updateFoodItem);

router.delete('/food-items/:id', deleteFoodItem);

// Additional admin routes for food items (GET)
router.get('/food-items', getAllFoodItems);

module.exports = router;