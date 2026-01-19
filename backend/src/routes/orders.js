const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  trackOrder
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { orderLimiter } = require('../middleware/rateLimiter');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

const createOrderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),

  // Support both FoodItem and Deal items.
  body('items.*').custom((value) => {
    const hasFoodItem = Boolean(value?.foodItem);
    const hasDeal = Boolean(value?.deal);
    if (hasFoodItem === hasDeal) {
      throw new Error('Each item must include exactly one of foodItem or deal');
    }
    return true;
  }),
  body('items.*.foodItem')
    .optional()
    .isMongoId()
    .withMessage('Invalid food item ID'),
  body('items.*.deal')
    .optional()
    .isMongoId()
    .withMessage('Invalid deal ID'),

  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('paymentMethod')
    .isIn(['cod', 'card', 'online'])
    .withMessage('Invalid payment method'),
  body('deliveryAddress.street')
    .notEmpty()
    .withMessage('Street address is required'),
  body('deliveryAddress.city')
    .notEmpty()
    .withMessage('City is required'),
  body('deliveryAddress.state')
    .notEmpty()
    .withMessage('State is required'),
  body('deliveryAddress.zipCode')
    .notEmpty()
    .withMessage('ZIP code is required')
];

const cancelOrderValidation = [
  body('cancellationReason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters')
];

// Routes
router.post('/', protect, orderLimiter, createOrderValidation, handleValidationErrors, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/cancel', protect, cancelOrderValidation, handleValidationErrors, cancelOrder);
router.get('/:id/track', protect, trackOrder);

module.exports = router;