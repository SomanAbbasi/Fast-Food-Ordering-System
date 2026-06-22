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
const { validate } = require('../middleware/validate');
const { categorySchema, foodItemSchema, orderStatusSchema } = require('../validators/admin');

const normalizeCategoryId = (req, res, next) => {
  const raw = req.body.category || req.body.categoryId;
  if (raw) {
    req.body.category = String(raw);
  }
  next();
};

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

// Order management — static trash routes BEFORE /orders/:id
router.get('/orders', getAllOrders);
router.delete('/orders/trash/all', deleteAllTrash);
router.delete('/orders/trash/by-date', deleteOrdersByDate);
router.post('/orders/bulk-delete', bulkDeleteOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', validate(orderStatusSchema), updateOrderStatus);
router.put('/orders/:id/delete', softDeleteOrder);
router.put('/orders/:id/restore', restoreOrder);
router.delete('/orders/:id/permanent', permanentlyDeleteOrder);

// Settings management
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Category management
router.post('/categories', upload.single('image'), compressAfterUpload, validate(categorySchema), createCategory);
router.put('/categories/:id', upload.single('image'), compressAfterUpload, validate(categorySchema), updateCategory);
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
}, normalizeCategoryId, validate(foodItemSchema), createFoodItem);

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
}, normalizeCategoryId, validate(foodItemSchema), updateFoodItem);

router.delete('/food-items/:id', deleteFoodItem);

// Additional admin routes for food items (GET)
router.get('/food-items', getAllFoodItems);

module.exports = router;