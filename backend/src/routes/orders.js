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
const { validate } = require('../middleware/validate');
const { createOrderSchema, cancelOrderSchema } = require('../validators/orders');

// Routes
router.post('/', protect, orderLimiter, validate(createOrderSchema), createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/cancel', protect, validate(cancelOrderSchema), cancelOrder);
router.get('/:id/track', protect, trackOrder);

module.exports = router;