const express = require('express');
const router = express.Router();

const {
  getAllOrders,
  getOrderById,
  updateOrderStatus
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { orderStatusSchema } = require('../validators/admin');

// Staff-only order handling routes (admins also allowed)
router.use(protect, authorize('admin', 'staff'));

router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', validate(orderStatusSchema), updateOrderStatus);

module.exports = router;
