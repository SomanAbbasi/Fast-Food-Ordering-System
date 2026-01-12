const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const Payment = require('../models/Payment');
const Counter = require('../models/Counter');
const { logger } = require('../config/database');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, deliveryAddress, notes } = req.body;
    const userId = req.user.id;

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    // Validate delivery address
    if (!deliveryAddress || !deliveryAddress.street || !deliveryAddress.city || 
        !deliveryAddress.state || !deliveryAddress.zipCode) {
      return res.status(400).json({
        success: false,
        message: 'Complete delivery address is required'
      });
    }

    // Get food items and validate availability
    const foodItemIds = items.map(item => item.foodItem);
    const foodItems = await FoodItem.find({ 
      _id: { $in: foodItemIds }, 
      isAvailable: true 
    });

    if (foodItems.length !== items.length) {
      return res.status(400).json({
        success: false,
        message: 'Some items are not available'
      });
    }

    // Calculate totals and prepare order items
    let totalAmount = 0;
    const orderItems = items.map(item => {
      const foodItem = foodItems.find(fi => fi._id.toString() === item.foodItem);
      
      // Calculate item specific total including options
      let itemUnitPrice = foodItem.price;
      let optionsTotal = 0;
      
      if (item.selectedOptions && Array.isArray(item.selectedOptions)) {
        item.selectedOptions.forEach(opt => {
          // In a real app we should validate option prices against DB options
          // For now assuming passed options are correct snapshots, or we could re-verify against foodItem.optionGroups
          optionsTotal += (opt.price * (opt.quantity || 1));
        });
      }
      
      const subtotal = (itemUnitPrice * item.quantity) + optionsTotal;
      totalAmount += subtotal;

      return {
        foodItem: item.foodItem,
        quantity: item.quantity,
        price: itemUnitPrice,
        selectedOptions: item.selectedOptions || [],
        subtotal
      };
    });

    // Generate readable sequential order number: ORD-YYYY-#####
    const year = new Date().getFullYear();
    const counterKey = `orders-${year}`;
    const counter = await Counter.findOneAndUpdate(
      { _id: counterKey },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const seq = Number(counter.seq || 1);
    const orderNumber = `ORD-${year}-${String(seq).padStart(5, '0')}`;

    // Create order
    const order = await Order.create({
      orderNumber,
      user: userId,
      items: orderItems,
      totalAmount,
      paymentMethod,
      deliveryAddress,
      notes: notes || ''
    });

    // Create payment record
    const payment = await Payment.create({
      order: order._id,
      amount: totalAmount,
      method: paymentMethod,
      status: paymentMethod === 'cod' ? 'pending' : 'pending'
    });

    // Persist payment reference on order (so populate('payment') works)
    order.payment = payment._id;
    await order.save();

    // Populate order with food items and user
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'name email phone')
      .populate('items.foodItem', 'name images price')
      .populate('payment', 'amount method status');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: populatedOrder
    });
  } catch (error) {
    logger.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const userId = req.user.id;

    // Build query
    let query = { user: userId };
    if (status) {
      query.status = status;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('items.foodItem', 'name images price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .select('-__v'),
      Order.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalOrders: total,
          ordersPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    logger.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.foodItem', 'name images description price ingredients allergens')
      .populate({
        path: 'payment',
        model: 'Payment',
        select: 'amount method status transactionId createdAt'
      })
      .select('-__v');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    logger.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the order
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    const cancellableStatuses = ['pending', 'confirmed'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled. Current status: ${order.status}`
      });
    }

    // Update order status
    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: cancellationReason || 'Cancelled by user'
    });
    order.cancellationReason = cancellationReason || 'Cancelled by user';
    order.cancelledAt = new Date();
    
    await order.save();

    // Update payment status if needed
    if (order.paymentMethod !== 'cod') {
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: 'refunded' },
        { new: true }
      );
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });
  } catch (error) {
    logger.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling order'
    });
  }
};

// @desc    Get order tracking info
// @route   GET /api/orders/:id/track
// @access  Private
const trackOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.foodItem', 'name images')
      .select('orderNumber status estimatedDeliveryTime deliveredAt createdAt items timeline');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to track this order'
      });
    }

    res.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        estimatedDeliveryTime: order.estimatedDeliveryTime,
        deliveredAt: order.deliveredAt,
        createdAt: order.createdAt,
        items: order.items,
        timeline: order.timeline
      }
    });
  } catch (error) {
    logger.error('Track order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while tracking order'
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  trackOrder
};