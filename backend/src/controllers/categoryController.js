const Category = require('../models/Category');
const { validationResult } = require('express-validator');
const { logger } = require('../config/database');

// @desc    Create a new category
// @route   POST /category/create
// @access  Private (Admin)
exports.createCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, type } = req.body;

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/ /g, '-')
      .replace(/[^\w-]+/g, '');

    // Check if category already exists
    let category = await Category.findOne({ $or: [{ name }, { slug }] });
    if (category) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    category = new Category({
      name,
      slug,
      type
    });

    await category.save();

    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    logger.error(`Create Category Error: ${error.message}`);
    res.status(500).json({ message: 'Server error creating category' });
  }
};

// @desc    Get all categories
// @route   GET /category/all
// @access  Public
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    logger.error(`Get Categories Error: ${error.message}`);
    res.status(500).json({ message: 'Server error fetching categories' });
  }
};
