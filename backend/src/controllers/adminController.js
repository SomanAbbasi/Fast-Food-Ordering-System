const User = require('../models/User');
const FoodItem = require('../models/FoodItem');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Settings = require('../models/Settings');
const { logger } = require('../config/database');
const { uploadImageFile, safeUnlink, isCloudinaryConfigured } = require('../utils/cloudinaryUpload');
const mongoose = require('mongoose');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get counts
    const [
      totalUsers,
      totalOrders,
      totalRevenue,
      todayOrders,
      todayRevenue,
      pendingOrders,
      preparingOrders,
      popularItems,
      totalMenuItems
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: ['delivered'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: today }, status: { $in: ['delivered'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'preparing' }),
      // Top-selling items based on delivered orders
      Order.aggregate([
        { $match: { status: 'delivered', isDeleted: { $ne: true } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.foodItem',
            orderCount: { $sum: '$items.quantity' },
          },
        },
        { $sort: { orderCount: -1 } },
        { $limit: 8 },
        {
          $lookup: {
            from: 'fooditems',
            localField: '_id',
            foreignField: '_id',
            as: 'item',
          },
        },
        { $unwind: '$item' },
        {
          $project: {
            _id: 0,
            foodItemId: '$item._id',
            name: '$item.name',
            price: '$item.basePrice',
            basePrice: '$item.basePrice',
            image: '$item.image',
            rating: '$item.rating',
            reviewCount: '$item.reviewsCount',
            reviewsCount: '$item.reviewsCount',
            orderCount: 1,
          },
        },
      ]),
      FoodItem.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalOrders,
          totalRevenue: totalRevenue[0]?.total || 0,
          todayOrders,
          todayRevenue: todayRevenue[0]?.total || 0,
          pendingOrders,
          preparingOrders,
          totalMenuItems
        },
        popularItems
      }
    });
  } catch (error) {
    logger.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard statistics'
    });
  }
};

// @desc    Get sales analytics (revenue + order growth)
// @route   GET /api/admin/analytics/sales
// @access  Private/Admin
const getSalesAnalytics = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;

    // Default: last 30 days
    const end = dateTo ? new Date(dateTo) : new Date();
    const start = dateFrom ? new Date(dateFrom) : new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // include entire end day when date-only is provided
    const endInclusive = new Date(end);
    endInclusive.setHours(23, 59, 59, 999);

    const diffDays = Math.ceil((endInclusive - start) / (1000 * 60 * 60 * 24));
    const bucket = diffDays > 62 ? 'month' : 'day';

    const matchBase = {
      createdAt: { $gte: start, $lte: endInclusive },
      isDeleted: { $ne: true }
    };

    const groupId =
      bucket === 'month'
        ? { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }
        : { y: { $year: '$createdAt' }, m: { $month: '$createdAt' }, d: { $dayOfMonth: '$createdAt' } };

    const [revenueAgg, ordersAgg] = await Promise.all([
      Order.aggregate([
        { $match: { ...matchBase, status: 'delivered' } },
        {
          $group: {
            _id: groupId,
            revenue: { $sum: '$totalAmount' },
            deliveredOrders: { $sum: 1 }
          }
        },
        { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } },
        {
          $project: {
            _id: 0,
            y: '$_id.y',
            m: '$_id.m',
            d: '$_id.d',
            revenue: 1,
            deliveredOrders: 1
          }
        }
      ]),
      Order.aggregate([
        { $match: matchBase },
        {
          $group: {
            _id: groupId,
            orders: { $sum: 1 }
          }
        },
        { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } },
        {
          $project: {
            _id: 0,
            y: '$_id.y',
            m: '$_id.m',
            d: '$_id.d',
            orders: 1
          }
        }
      ])
    ]);

    const formatLabel = (p) => {
      const mm = String(p.m).padStart(2, '0');
      if (bucket === 'month') return `${p.y}-${mm}`;
      const dd = String(p.d).padStart(2, '0');
      return `${p.y}-${mm}-${dd}`;
    };

    res.json({
      success: true,
      data: {
        meta: {
          dateFrom: start.toISOString(),
          dateTo: endInclusive.toISOString(),
          bucket
        },
        revenueSeries: revenueAgg.map((p) => ({
          label: formatLabel(p),
          revenue: p.revenue,
          deliveredOrders: p.deliveredOrders
        })),
        orderGrowthSeries: ordersAgg.map((p) => ({
          label: formatLabel(p),
          orders: p.orders
        }))
      }
    });
  } catch (error) {
    logger.error('Sales analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, isBlocked } = req.query;

    // Build query
    let query = { role: 'user' };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (isBlocked !== undefined) {
      query.isBlocked = isBlocked === 'true';
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .select('-password -__v'),
      User.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalUsers: total,
          usersPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// @desc    Toggle user block status
// @route   PUT /api/admin/users/:id/toggle-block
// @access  Private/Admin
const toggleUserBlock = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      data: user
    });
  } catch (error) {
    logger.error('Toggle user block error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user status'
    });
  }
};

// @desc    Get user details
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user details'
    });
  }
};

// @desc    Get user orders and stats
// @route   GET /api/admin/users/:id/orders
// @access  Private/Admin
const getUserOrders = async (req, res) => {
  try {
    const userId = req.params.id;
    const mongoose = require('mongoose');

    // Fetch all orders for this user
    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('items.foodItem', 'name image basePrice')
      .populate('items.deal', 'title image discountedPrice')
      .select('-__v');

    // Calculate stats
    const stats = await Order.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        orders,
        stats: stats[0] || { totalOrders: 0, totalSpent: 0, averageOrderValue: 0 }
      }
    });
  } catch (error) {
    logger.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user orders'
    });
  }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, dateFrom, dateTo, deleted, search, dateFilter } = req.query;

    // Build query — use $ne:true for active list so legacy docs without isDeleted still show
    let query = {};
    const showTrash = String(deleted).toLowerCase() === 'true';

    if (showTrash) {
      query.isDeleted = true;
    } else {
      query.isDeleted = { $ne: true };
    }

    if (status) {
      query.status = status;
    }

    // Date filter for trash section (filter by deletedAt date)
    if (dateFilter && showTrash) {
      const filterDate = new Date(dateFilter);
      filterDate.setHours(0, 0, 0, 0);
      const endDate = new Date(dateFilter);
      endDate.setHours(23, 59, 59, 999);
      
      query.deletedAt = {
        $gte: filterDate,
        $lte: endDate
      };
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }

    // Search functionality
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      
      // Find users matching name or email
      const users = await User.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).select('_id');
      
      const userIds = users.map(user => user._id);

      const searchConditions = [
        { orderNumber: searchRegex },
        { user: { $in: userIds } } // Search by user ID found from name/email
      ];
      
      // If search looks like an ObjectId, add it to the query
      if (search.match(/^[0-9a-fA-F]{24}$/)) {
        searchConditions.push({ _id: search });
      }

      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { $or: searchConditions }
        ];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email phone')
        .populate('items.foodItem', 'name image')
        .populate('items.deal', 'title image discountedPrice')
        .sort(showTrash ? { deletedAt: -1 } : { createdAt: -1 })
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
    logger.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
};

// @desc    Get a single order (admin)
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.foodItem', 'name basePrice image category')
      .populate('items.deal', 'title image discountedPrice')
      .populate('payment');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    logger.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
};

// @desc    Soft delete an order
// @route   PUT /api/admin/orders/:id/delete
// @access  Private/Admin
const softDeleteOrder = async (req, res) => {
  try {
    const existing = await Order.findById(req.params.id).select('isDeleted');

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (existing.isDeleted) {
      return res.json({
        success: true,
        message: 'Order is already in trash',
        data: existing
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: req.user._id || req.user.id,
      },
      { new: true, runValidators: false }
    );

    res.json({
      success: true,
      message: 'Order moved to trash',
      data: order
    });
  } catch (error) {
    logger.error('Soft delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting order'
    });
  }
};

// @desc    Restore a deleted order
// @route   PUT /api/admin/orders/:id/restore
// @access  Private/Admin
const restoreOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!order.isDeleted) {
      return res.status(400).json({
        success: false,
        message: 'Order is not in trash'
      });
    }

    order.isDeleted = false;
    order.deletedAt = null;
    order.deletedBy = null;

    await order.save();

    res.json({
      success: true,
      message: 'Order restored successfully',
      data: order
    });
  } catch (error) {
    logger.error('Restore order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while restoring order'
    });
  }
};

// @desc    Permanently delete an order (hard delete)
// @route   DELETE /api/admin/orders/:id/permanent
// @access  Private/Admin
const permanentlyDeleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Only allow hard delete from trash
    if (!order.isDeleted) {
      return res.status(400).json({
        success: false,
        message: 'Order must be in trash before permanent delete'
      });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Order permanently deleted'
    });
  } catch (error) {
    logger.error('Permanent delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while permanently deleting order'
    });
  }
};

// @desc    Bulk delete orders
// @route   POST /api/admin/orders/bulk-delete
// @access  Private/Admin
const bulkDeleteOrders = async (req, res) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of order IDs'
      });
    }

    // Only delete orders that are already in trash
    const result = await Order.deleteMany({
      _id: { $in: orderIds },
      isDeleted: true
    });

    res.json({
      success: true,
      message: `${result.deletedCount} order(s) permanently deleted`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Bulk delete orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while bulk deleting orders'
    });
  }
};

// @desc    Delete all trash orders
// @route   DELETE /api/admin/orders/trash/all
// @access  Private/Admin
const deleteAllTrash = async (req, res) => {
  try {
    const result = await Order.deleteMany({ isDeleted: true });

    res.json({
      success: true,
      message: `${result.deletedCount} order(s) permanently deleted from trash`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Delete all trash error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting all trash orders'
    });
  }
};

// @desc    Delete orders by date
// @route   DELETE /api/admin/orders/trash/by-date
// @access  Private/Admin
const deleteOrdersByDate = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a date'
      });
    }

    // Create date range for the entire day
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const result = await Order.deleteMany({
      isDeleted: true,
      deletedAt: {
        $gte: startDate,
        $lte: endDate
      }
    });

    res.json({
      success: true,
      message: `${result.deletedCount} order(s) from ${date} permanently deleted`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Delete orders by date error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting orders by date'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Validate status transition
    const validStatuses = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    // Prevent invalid backward transitions (optional, but good for strict flow)
    // For now, we'll just allow admin to change status freely but log it
    
    // Update status
    order.status = status;
    
    // Add to history
    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status} by admin`
    });

    if (status === 'delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'cod') {
        order.paymentStatus = 'completed';
        // Update payment record as well
        if (order.payment) {
          await Payment.findByIdAndUpdate(order.payment, { status: 'completed' });
        }
      }
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    logger.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order status'
    });
  }
};

// @desc    Create category
// @route   POST /api/admin/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  try {
    const { name, description, sortOrder } = req.body;
    let image = null;
    if (req.file) {
      if (isCloudinaryConfigured()) {
        image = await uploadImageFile(req.file.path, { folder: 'fast-food/categories' });
        await safeUnlink(req.file.path);
      } else {
        image = req.file.filename;
      }
    }

    const category = await Category.create({
      name,
      description,
      image,
      sortOrder: sortOrder || 0
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    logger.error('Create category error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while creating category'
    });
  }
};

// @desc    Update category
// @route   PUT /api/admin/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const { name, description, isActive, sortOrder } = req.body;
    const updateData = { name, description, isActive, sortOrder };

    if (req.file) {
      if (isCloudinaryConfigured()) {
        updateData.image = await uploadImageFile(req.file.path, { folder: 'fast-food/categories' });
        await safeUnlink(req.file.path);
      } else {
        updateData.image = req.file.filename;
      }
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    logger.error('Update category error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating category'
    });
  }
};

// @desc    Delete category
// @route   DELETE /api/admin/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has food items
    const foodItemsCount = await FoodItem.countDocuments({ category: req.params.id });
    if (foodItemsCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with existing food items'
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    logger.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting category'
    });
  }
};

// @desc    Create food item
// @route   POST /api/admin/food-items
// @access  Private/Admin
const createFoodItem = async (req, res) => {
  try {
    const foodItemData = { ...req.body };
    
    // Parse options if it is a string (coming from FormData)
    if (typeof foodItemData.options === 'string') {
      try {
        foodItemData.options = JSON.parse(foodItemData.options);
      } catch (err) {
        logger.error('Error parsing options JSON:', err);
        return res.status(400).json({
           success: false,
           message: 'Invalid format for options'
        });
      }
    }

    if (req.files && req.files.length > 0) {
      // Model expects single 'image' string, take the first one
      if (isCloudinaryConfigured()) {
        foodItemData.image = await uploadImageFile(req.files[0].path, { folder: 'fast-food/food-items' });
        await safeUnlink(req.files[0].path);
      } else {
        foodItemData.image = req.files[0].filename;
      }
    } else {
      delete foodItemData.image; 
    }
    // Remove temporary field from parsing
    delete foodItemData.images;

    const foodItem = await FoodItem.create(foodItemData);

    const populatedFoodItem = await FoodItem.findById(foodItem._id)
      .populate('category', 'name')
      .select('-__v');

    res.status(201).json({
      success: true,
      message: 'Food item created successfully',
      data: populatedFoodItem
    });
  } catch (error) {
    logger.error('Create food item error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating food item'
    });
  }
};

// @desc    Update food item
// @route   PUT /api/admin/food-items/:id
// @access  Private/Admin
const updateFoodItem = async (req, res) => {
  try {
    const foodItemData = { ...req.body };
    
    // Parse options if it is a string (coming from FormData)
    if (typeof foodItemData.options === 'string') {
      try {
        foodItemData.options = JSON.parse(foodItemData.options);
      } catch (err) {
        logger.error('Error parsing options JSON:', err);
        return res.status(400).json({
           success: false,
           message: 'Invalid format for options'
        });
      }
    }

    if (req.files && req.files.length > 0) {
        if (isCloudinaryConfigured()) {
          foodItemData.image = await uploadImageFile(req.files[0].path, { folder: 'fast-food/food-items' });
          await safeUnlink(req.files[0].path);
        } else {
          foodItemData.image = req.files[0].filename;
        }
    }
    delete foodItemData.images;

    const foodItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      foodItemData,
      { new: true, runValidators: true }
    )
    .populate('category', 'name')
    .select('-__v');

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    res.json({
      success: true,
      message: 'Food item updated successfully',
      data: foodItem
    });
  } catch (error) {
    logger.error('Update food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating food item'
    });
  }
};

// @desc    Delete food item
// @route   DELETE /api/admin/food-items/:id
// @access  Private/Admin
const deleteFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    await FoodItem.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Food item deleted successfully'
    });
  } catch (error) {
    logger.error('Delete food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting food item'
    });
  }
};

// @desc    Get all food items (admin)
// @route   GET /api/admin/food-items
// @access  Private/Admin
const getAllFoodItems = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;

    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Only filter by category if a specific category is provided and it's not empty
    if (category && category.trim() !== '') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        query.category = new mongoose.Types.ObjectId(category);
      }
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Use aggregation to sort by category sortOrder
    const itemsAggregation = await FoodItem.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryData'
        }
      },
      { $unwind: { path: '$categoryData', preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          categorySortOrder: { $ifNull: ['$categoryData.sortOrder', 999] },
          categoryName: { $ifNull: ['$categoryData.name', 'Uncategorized'] }
        }
      },
      { $sort: { categorySortOrder: 1, categoryName: 1, name: 1 } },
      { $skip: skip },
      { $limit: limitNum },
      {
        $project: {
          name: 1,
          description: 1,
          basePrice: 1,
          price: 1,
          image: 1,
          images: 1,
          category: '$categoryData',
          isAvailable: 1,
          isVegetarian: 1,
          isSpicy: 1,
          isDeal: 1,
          isNewArrival: 1,
          prepTime: 1,
          rating: 1,
          reviewCount: 1,
          createdAt: 1
        }
      }
    ]);

    const total = await FoodItem.countDocuments(query);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        items: itemsAggregation,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalItems: total,
          itemsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    logger.error('Get all food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching food items'
    });
  }
};

// @desc    Get system settings
// @route   GET /api/admin/settings
// @access  Private/Admin
const getSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    logger.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching settings'
    });
  }
};

// @desc    Update system settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
const updateSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    
    // Update fields
    const allowedUpdates = [
      'siteName', 'contactEmail', 'enableNotifications', 
      'maintenanceMode', 'theme', 'currency', 'deliveryFee', 'minOrderValue', 'profilePicture'
    ];
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    logger.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating settings'
    });
  }
};

// @desc    Get notification count (pending orders)
// @route   GET /api/admin/notifications/count
// @access  Private/Admin
const getNotificationCount = async (req, res) => {
  try {
    const pendingCount = await Order.countDocuments({ 
      status: 'pending',
      isDeleted: { $ne: true }
    });

    res.json({
      success: true,
      data: {
        count: pendingCount
      }
    });
  } catch (error) {
    logger.error('Get notification count error:', {
      error: error.message,
      stack: error.stack
    });
    res.status(500).json({
      success: false,
      message: 'Failed to get notification count'
    });
  }
};

module.exports = {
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
};