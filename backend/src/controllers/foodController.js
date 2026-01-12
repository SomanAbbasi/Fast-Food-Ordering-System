const FoodItem = require('../models/FoodItem');
const { validationResult } = require('express-validator');
const { logger } = require('../config/database');

// Mock Cloudinary upload function (Replace with actual implementation)
const uploadToCloudinary = async (file) => {
  // In a real implementation:
  // const result = await cloudinary.uploader.upload(file.path);
  // return result.secure_url;
  
  return `https://res.cloudinary.com/demo/image/upload/v1/mock/${file.filename}`;
};

// @desc    Create a new food item
// @route   POST /api/menu/food/create
// @access  Private (Admin)
exports.createFoodItem = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    let imageUrl = '';
    
    // Handle image upload if a file is present
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file);
    } else if (req.body.image) {
        // Allow passing a URL string directly
        imageUrl = req.body.image;
    }

    // Parse options if it's sent as a JSON string (common with multipart/form-data)
    let options = req.body.options;
    if (typeof options === 'string') {
      try {
        options = JSON.parse(options);
      } catch (e) {
        return res.status(400).json({ message: 'Invalid options format' });
      }
    }

    const foodItem = new FoodItem({
      name: req.body.name,
      categoryId: req.body.categoryId,
      basePrice: req.body.basePrice,
      prepTime: req.body.prepTime,
      description: req.body.description,
      image: imageUrl,
      options: options || {} // Dynamic options object
    });

    await foodItem.save();

    res.status(201).json({
      success: true,
      data: foodItem
    });
  } catch (error) {
    logger.error(`Create Food Item Error: ${error.message}`);
    res.status(500).json({ message: 'Server error creating food item' });
  }
};
// @desc    Get featured items for slider
// @route   GET /api/menu/food/featured
// @access  Public
exports.getFeaturedItems = async (req, res) => {
  try {
    const featuredItems = await FoodItem.find({ isFeatured: true })
      .populate('category', 'name')
      .sort({ featuredOrder: 1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: featuredItems
    });
  } catch (error) {
    logger.error(`Get Featured Items Error: ${error.message}`);
    res.status(500).json({ message: 'Server error fetching featured items' });
  }
};

// @desc    Toggle featured status of a food item
// @route   PUT /api/menu/food/:id/featured
// @access  Private (Admin)
exports.toggleFeatured = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    const updateData = {
      isFeatured: !foodItem.isFeatured
    };

    // If making featured, set featured details
    if (!foodItem.isFeatured && req.body.featuredDetails) {
      const details = req.body.featuredDetails;
      updateData.featuredTitle = details.featuredTitle || details.title || foodItem.name;
      updateData.featuredSubtitle = details.featuredSubtitle || details.subtitle || foodItem.description;
      updateData.featuredAccent = details.featuredAccent || details.accent || '';
      updateData.featuredOrder = details.featuredOrder !== undefined ? details.featuredOrder : (details.order !== undefined ? details.order : 0);
    }

    const updatedFoodItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: false }
    ).populate('category', 'name');

    res.status(200).json({
      success: true,
      data: updatedFoodItem
    });
  } catch (error) {
    logger.error(`Toggle Featured Error: ${error.message}`);
    console.error('Toggle Featured Error Details:', error);
    res.status(500).json({ message: 'Server error toggling featured status', error: error.message });
  }
};

// @desc    Update featured details
// @route   PUT /api/menu/food/:id/featured-details
// @access  Private (Admin)
exports.updateFeaturedDetails = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    const updateData = {};
    
    if (req.body.featuredTitle !== undefined) updateData.featuredTitle = req.body.featuredTitle;
    if (req.body.featuredSubtitle !== undefined) updateData.featuredSubtitle = req.body.featuredSubtitle;
    if (req.body.featuredAccent !== undefined) updateData.featuredAccent = req.body.featuredAccent;
    if (req.body.featuredOrder !== undefined) updateData.featuredOrder = req.body.featuredOrder;
    if (req.body.isFeatured !== undefined) updateData.isFeatured = req.body.isFeatured;

    const updatedFoodItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: false }
    ).populate('category', 'name');

    res.status(200).json({
      success: true,
      data: updatedFoodItem
    });
  } catch (error) {
    logger.error(`Update Featured Details Error: ${error.message}`);
    res.status(500).json({ message: 'Server error updating featured details' });
  }
};