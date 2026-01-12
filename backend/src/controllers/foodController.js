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
