const Review = require('../models/Review');
const FoodItem = require('../models/FoodItem');
const Order = require('../models/Order');
const { logger } = require('../config/database');

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private (User)
const createReview = async (req, res) => {
  try {
    const { foodItemId, orderId, rating, reviewText } = req.body;
    const userId = req.user.id;

    // Check if food item exists
    const foodItem = await FoodItem.findById(foodItemId);
    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to review this order'
      });
    }

    // Check if order is delivered
    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'You can only review delivered items'
      });
    }

    // Check if the food item is in the order
    const isItemInOrder = order.items.some(
      item => item.foodItem.toString() === foodItemId
    );

    if (!isItemInOrder) {
      return res.status(400).json({
        success: false,
        message: 'This food item was not found in your order'
      });
    }

    // Check if user already reviewed this item in this order
    const existingReview = await Review.findOne({
      user: userId,
      foodItem: foodItemId,
      order: orderId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this item for this order'
      });
    }

    const review = await Review.create({
      user: userId,
      foodItem: foodItemId,
      order: orderId,
      rating,
      reviewText,
      status: 'pending' // Default status
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully and is pending approval',
      data: review
    });
  } catch (error) {
    logger.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating review'
    });
  }
};

// @desc    Get reviews for a food item
// @route   GET /api/reviews/food/:foodId
// @access  Public
const getFoodItemReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const query = { 
      foodItem: req.params.foodId,
      status: 'approved' 
    };

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('user', 'name avatar') // Assuming user has avatar field now
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalReviews: total,
          reviewsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    logger.error('Get food item reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reviews'
    });
  }
};

// @desc    Get approved reviews (Public - for homepage)
// @route   GET /api/reviews/approved
// @access  Public
const getApprovedReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const query = { status: 'approved' };

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('user', 'name avatar')
        .populate('foodItem', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalReviews: total,
          reviewsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (error) {
    logger.error('Get approved reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reviews',
    });
  }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/admin/reviews
// @access  Private/Admin
const getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search, rating, dateFrom, dateTo } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }

    if (rating) {
      const r = Number(rating)
      if (!Number.isNaN(r)) query.rating = r
    }

    if (dateFrom || dateTo) {
      query.createdAt = {}
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom)
      if (dateTo) query.createdAt.$lte = new Date(dateTo)
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');

      const or = [{ reviewText: { $regex: searchRegex } }]

      // Search by order id
      if (search.match(/^[0-9a-fA-F]{24}$/)) {
        or.push({ order: search })
      }

      // Search by orderNumber (requires looking up matching order ids)
      const orders = await Order.find({ orderNumber: { $regex: searchRegex } }).select('_id')
      if (orders.length) {
        or.push({ order: { $in: orders.map((o) => o._id) } })
      }

      query.$or = or
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('user', 'name email avatar')
        .populate('foodItem', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalReviews: total,
          reviewsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    logger.error('Get all reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reviews'
    });
  }
};

// @desc    Review analytics (Admin)
// @route   GET /api/reviews/admin/analytics
// @access  Private/Admin
const getReviewAnalytics = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;

    const end = dateTo ? new Date(dateTo) : new Date();
    const start = dateFrom ? new Date(dateFrom) : new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date range' });
    }

    const endInclusive = new Date(end);
    endInclusive.setHours(23, 59, 59, 999);

    const diffDays = Math.ceil((endInclusive - start) / (1000 * 60 * 60 * 24));
    const bucket = diffDays > 62 ? 'month' : 'day';

    const matchBase = {
      createdAt: { $gte: start, $lte: endInclusive },
      status: 'approved',
    };

    const groupId =
      bucket === 'month'
        ? { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }
        : { y: { $year: '$createdAt' }, m: { $month: '$createdAt' }, d: { $dayOfMonth: '$createdAt' } };

    const [summaryAgg, breakdownAgg, seriesAgg, mostReviewedAgg] = await Promise.all([
      Review.aggregate([
        { $match: matchBase },
        {
          $group: {
            _id: null,
            totalReviews: { $sum: 1 },
            avgRating: { $avg: '$rating' },
          },
        },
      ]),
      Review.aggregate([
        { $match: matchBase },
        { $group: { _id: '$rating', count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
      ]),
      Review.aggregate([
        { $match: matchBase },
        { $group: { _id: groupId, count: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
        { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } },
      ]),
      Review.aggregate([
        { $match: matchBase },
        { $group: { _id: '$foodItem', count: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
        { $sort: { count: -1 } },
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
            images: '$item.images',
            reviewCount: '$count',
            avgRating: { $round: ['$avgRating', 1] },
          },
        },
      ]),
    ]);

    const summary = summaryAgg?.[0] || { totalReviews: 0, avgRating: 0 };

    const breakdown = [5, 4, 3, 2, 1].map((r) => {
      const found = breakdownAgg.find((x) => Number(x._id) === r);
      return { rating: r, count: found ? found.count : 0 };
    });

    const formatLabel = (p) => {
      const mm = String(p._id.m).padStart(2, '0');
      if (bucket === 'month') return `${p._id.y}-${mm}`;
      const dd = String(p._id.d).padStart(2, '0');
      return `${p._id.y}-${mm}-${dd}`;
    };

    const reviewsSeries = seriesAgg.map((p) => ({
      label: formatLabel(p),
      count: p.count,
      avgRating: Math.round((p.avgRating || 0) * 10) / 10,
    }));

    res.json({
      success: true,
      data: {
        meta: {
          dateFrom: start.toISOString(),
          dateTo: endInclusive.toISOString(),
          bucket,
        },
        summary: {
          totalReviews: summary.totalReviews || 0,
          avgRating: Math.round((summary.avgRating || 0) * 10) / 10,
        },
        breakdown,
        mostReviewedItems: mostReviewedAgg || [],
        reviewsSeries,
      },
    });
  } catch (error) {
    logger.error('Review analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching review analytics',
    });
  }
};

// @desc    Update review status (Admin)
// @route   PUT /api/admin/reviews/:id/status
// @access  Private/Admin
const updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      message: `Review ${status} successfully`,
      data: review
    });
  } catch (error) {
    logger.error('Update review status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating review status'
    });
  }
};

// @desc    Reply to review (Admin)
// @route   PUT /api/admin/reviews/:id/reply
// @access  Private/Admin
const replyToReview = async (req, res) => {
  try {
    const { reply } = req.body;

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { adminReply: reply },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      message: 'Reply added successfully',
      data: review
    });
  } catch (error) {
    logger.error('Reply to review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while replying to review'
    });
  }
};

// @desc    Delete review (Admin)
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    logger.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting review'
    });
  }
};

module.exports = {
  createReview,
  getFoodItemReviews,
  getApprovedReviews,
  getAllReviews,
  getReviewAnalytics,
  updateReviewStatus,
  replyToReview,
  deleteReview
};
