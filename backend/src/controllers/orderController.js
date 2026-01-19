const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const Deal = require('../models/Deal');
const Payment = require('../models/Payment');
const Counter = require('../models/Counter');
const Settings = require('../models/Settings');
const { logger } = require('../config/database');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, deliveryAddress, notes } = req.body;
    const userId = req.user.id;

    logger.info('Creating order:', {
      userId,
      itemCount: items?.length,
      paymentMethod,
      deliveryAddress
    });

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

    // Normalize items to support both FoodItem and Deal
    const normalizedItems = items.map(item => {
      const itemType = item.itemType || (item.deal ? 'deal' : 'food');
      return { ...item, itemType };
    });

    const foodItemIds = normalizedItems
      .filter(item => item.itemType === 'food')
      .map(item => item.foodItem);
    const dealIds = normalizedItems
      .filter(item => item.itemType === 'deal')
      .map(item => item.deal);

    const [foodItems, deals] = await Promise.all([
      foodItemIds.length
        ? FoodItem.find({ _id: { $in: foodItemIds } })
        : Promise.resolve([]),
      dealIds.length
        ? Deal.find({ _id: { $in: dealIds }, isActive: true })
        : Promise.resolve([])
    ]);

    logger.info('Found order entities:', {
      food: { requested: foodItemIds.length, found: foodItems.length },
      deals: { requested: dealIds.length, found: deals.length }
    });

    if (foodItems.length !== foodItemIds.length || deals.length !== dealIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Some items are not available'
      });
    }

    // Calculate totals and prepare order items
    let totalAmount = 0;
    const orderItems = normalizedItems.map(item => {
      // If unitPrice is provided from frontend, prefer it.
      let unitPriceWithOptions;

      if (item.itemType === 'deal') {
        const deal = deals.find(d => d._id.toString() === item.deal);

        if (!deal) {
          logger.error('Deal not found:', { dealId: item.deal });
          throw new Error(`Deal ${item.deal} not found`);
        }

        unitPriceWithOptions = (item.unitPrice && item.unitPrice > 0)
          ? Number(item.unitPrice)
          : Number(deal.discountedPrice || 0);

        const subtotal = unitPriceWithOptions * item.quantity;

        if (isNaN(subtotal) || subtotal < 0) {
          logger.error('Invalid subtotal calculated for deal:', {
            deal: deal.title,
            unitPriceWithOptions,
            quantity: item.quantity,
            subtotal
          });
          throw new Error(`Invalid price calculation for ${deal.title}`);
        }

        totalAmount += subtotal;

        return {
          itemType: 'deal',
          deal: item.deal,
          quantity: item.quantity,
          price: unitPriceWithOptions,
          instructions: item.instructions || '',
          subtotal: Number(subtotal.toFixed(2))
        };
      }

      const foodItem = foodItems.find(fi => fi._id.toString() === item.foodItem);

      if (!foodItem) {
        logger.error('Food item not found:', { foodItemId: item.foodItem });
        throw new Error(`Food item ${item.foodItem} not found`);
      }

      if (item.unitPrice && item.unitPrice > 0) {
        unitPriceWithOptions = Number(item.unitPrice);
        logger.info('Using unitPrice from frontend:', {
          itemId: item.foodItem,
          foodItemName: foodItem.name,
          unitPrice: item.unitPrice,
          quantity: item.quantity
        });
      } else {
        let itemUnitPrice = foodItem.basePrice || foodItem.price || 0;
        let optionsTotal = 0;

        logger.info('Calculating price from basePrice + options:', {
          itemId: item.foodItem,
          foodItemName: foodItem.name,
          basePrice: foodItem.basePrice,
          quantity: item.quantity
        });

        if (item.selectedSize && item.selectedSize.price) {
          optionsTotal += Number(item.selectedSize.price);
        }

        if (item.selectedRadio && typeof item.selectedRadio === 'object') {
          Object.values(item.selectedRadio).forEach(choice => {
            if (choice && choice.price) {
              optionsTotal += Number(choice.price);
            }
          });
        }

        if (item.selectedAddons && Array.isArray(item.selectedAddons)) {
          item.selectedAddons.forEach(addon => {
            if (addon && addon.price) {
              optionsTotal += Number(addon.price);
            }
          });
        }

        if (item.selectedDrinks && typeof item.selectedDrinks === 'object') {
          Object.entries(item.selectedDrinks).forEach(([drinkName, qty]) => {
            const drink = foodItem.options?.drinks?.find(d => d.name === drinkName);
            if (drink && drink.price) {
              optionsTotal += Number(drink.price) * Number(qty);
            }
          });
        }

        if (item.selectedOptions && Array.isArray(item.selectedOptions)) {
          item.selectedOptions.forEach(opt => {
            optionsTotal += Number(opt.price || 0) * Number(opt.quantity || 1);
          });
        }

        unitPriceWithOptions = itemUnitPrice + optionsTotal;
      }

      const subtotal = unitPriceWithOptions * item.quantity;

      logger.info('Final calculation for item:', {
        unitPriceWithOptions,
        quantity: item.quantity,
        subtotal
      });

      if (isNaN(subtotal) || subtotal < 0) {
        logger.error('Invalid subtotal calculated:', {
          foodItem: foodItem.name,
          quantity: item.quantity,
          subtotal
        });
        throw new Error(`Invalid price calculation for ${foodItem.name}`);
      }

      totalAmount += subtotal;

      return {
        itemType: 'food',
        foodItem: item.foodItem,
        quantity: item.quantity,
        price: unitPriceWithOptions,
        selectedSize: item.selectedSize || null,
        selectedRadio: item.selectedRadio || null,
        selectedAddons: item.selectedAddons || [],
        selectedDrinks: item.selectedDrinks || {},
        selectedOptions: item.selectedOptions || [],
        instructions: item.instructions || '',
        subtotal: Number(subtotal.toFixed(2))
      };
    });

    // Add delivery fee from settings
    const settings = await Settings.findOne();
    const deliveryFee = settings?.deliveryFee || 0;
    totalAmount += deliveryFee;

    logger.info('Order totals calculated:', {
      itemTotal: totalAmount - deliveryFee,
      deliveryFee,
      totalAmount,
      itemCount: orderItems.length,
      orderItems: orderItems.map(item => ({
        foodItem: item.foodItem,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal
      }))
    });

    // Validate totals
    if (isNaN(totalAmount) || totalAmount <= 0) {
      logger.error('Invalid total amount calculated:', { 
        totalAmount, 
        orderItems,
        rawItems: items 
      });
      return res.status(400).json({
        success: false,
        message: 'Failed to calculate order total. Please ensure all items have valid prices.'
      });
    }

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
      deliveryFee,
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
      .populate('items.foodItem', 'name image basePrice')
      .populate('items.deal', 'title image discountedPrice')
      .populate('payment', 'amount method status');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: populatedOrder
    });
  } catch (error) {
    logger.error('Create order error:', {
      error: error.message,
      stack: error.stack,
      name: error.name,
      userId: req.user?.id
    });
    
    // Send specific error message if available
    const errorMessage = error.message || 'Server error while creating order';
    const statusCode = error.name === 'ValidationError' ? 400 : 500;
    
    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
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
        .populate('items.foodItem', 'name image basePrice category')
        .populate('items.deal', 'title image discountedPrice')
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
      .populate('items.foodItem', 'name image description basePrice ingredients allergens category')
      .populate('items.deal', 'title image discountedPrice')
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
      .populate('items.foodItem', 'name image')
      .populate('items.deal', 'title image')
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