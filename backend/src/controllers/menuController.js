const FoodItem = require('../models/FoodItem');
const Category = require('../models/Category');
const Settings = require('../models/Settings');
const { logger } = require('../config/database');

// @desc    Get all categories
// @route   GET /api/menu/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    // Use a simpler query if possible, or optimize the aggregation
    // If item counts are not strictly necessary for the initial render, consider removing the lookup
    // For now, we'll keep it but ensure indexes are used.
    
    const categories = await Category.aggregate([
      { $match: { isActive: true } },
      { $sort: { sortOrder: 1, name: 1 } },
      {
        $lookup: {
          from: 'fooditems',
          let: { catId: '$_id' },
          pipeline: [
            { $match: { 
                $expr: { 
                  $and: [
                    { $eq: ['$category', '$$catId'] }, // Updated to match renamed field in FoodItem model
                    { $eq: ['$isAvailable', true] }
                  ]
                }
            }},
            { $count: "count" }
          ],
          as: 'itemCountResult'
        }
      },
      {
        $project: {
          name: 1,
          description: 1,
          image: 1,
          sortOrder: 1,
          isActive: 1,
          itemCount: { $ifNull: [{ $arrayElemAt: ["$itemCountResult.count", 0] }, 0] }
        }
      }
    ]);

    res.json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
};

// @desc    Get all food items with filtering
// @route   GET /api/menu/items
// @access  Public
const getFoodItems = async (req, res) => {
  try {
    const {
      category,
      search,
      isVegetarian,
      isSpicy,
      isDeal,
      isNewArrival,
      minPrice,
      maxPrice,
      sortBy = 'category',
      sortOrder = 'asc',
      page = 1,
      limit = 1000
    } = req.query;

    // Build query
    let query = { isAvailable: true };
    
    // Category filter
    if (category) {
      query.category = category;
    }

    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ingredients: { $regex: search, $options: 'i' } }
      ];
    }

    // Dietary filters
    if (isVegetarian !== undefined) {
      query.isVegetarian = isVegetarian === 'true';
    }
    if (isSpicy !== undefined) {
      query.isSpicy = isSpicy === 'true';
    }
    if (isDeal !== undefined) {
      query.isDeal = isDeal === 'true';
    }
    if (isNewArrival !== undefined) {
      query.isNewArrival = isNewArrival === 'true';
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Sort configuration
    const sortOptions = {};
    const validSortFields = ['name', 'price', 'rating', 'createdAt', 'preparationTime', 'category'];
    if (validSortFields.includes(sortBy)) {
      if (sortBy === 'category') {
        // When sorting by category, also sort by name within each category
        sortOptions['category'] = sortOrder === 'asc' ? 1 : -1;
        sortOptions['name'] = 1;
      } else {
        sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;
      }
    } else {
      sortOptions.isDeal = -1;
      sortOptions.name = 1; // Default sort by name
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute queries
    const [items, total] = await Promise.all([
      FoodItem.find(query)
        .populate('category', 'name')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .select('-__v'),
      FoodItem.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: {
        items,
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
    logger.error('Get food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching food items'
    });
  }
};

// @desc    Get single food item
// @route   GET /api/menu/items/:id
// @access  Public
const getFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.findById(req.params.id)
      .populate('category', 'name description')
      .select('-__v');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    logger.error('Get food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching food item'
    });
  }
};

// @desc    Search food items
// @route   GET /api/menu/search
// @access  Public
const searchFoodItems = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      });
    }

    const items = await FoodItem.find({
      isAvailable: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { ingredients: { $regex: q, $options: 'i' } }
      ]
    })
      .populate('category', 'name')
      .limit(parseInt(limit))
      .select('name description price images rating category')
      .sort({ rating: -1, name: 1 });

    res.json({
      success: true,
      query: q,
      count: items.length,
      data: items
    });
  } catch (error) {
    logger.error('Search food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching food items'
    });
  }
};

// @desc    Get popular items
// @route   GET /api/menu/popular
// @access  Public
const getPopularItems = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const items = await FoodItem.find({ 
      isAvailable: true,
      rating: { $gte: 4.0 },
      reviewCount: { $gte: 5 }
    })
      .populate('category', 'name')
      .sort({ rating: -1, reviewCount: -1 })
      .limit(parseInt(limit))
      .select('-__v');

    res.json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    logger.error('Get popular items error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching popular items'
    });
  }
};

// @desc    Get public settings (delivery fee, min order, etc.)
// @route   GET /api/menu/settings
// @access  Public
const getPublicSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    
    // Only return public fields
    res.json({
      success: true,
      data: {
        deliveryFee: settings.deliveryFee || 0,
        minOrderValue: settings.minOrderValue || 0,
        currency: settings.currency || 'USD'
      }
    });
  } catch (error) {
    logger.error('Get public settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching settings'
    });
  }
};

module.exports = {
  getCategories,
  getFoodItems,
  getFoodItem,
  searchFoodItems,
  getPopularItems,
  getPublicSettings
};