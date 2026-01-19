const Deal = require('../models/Deal');
const { logger } = require('../config/database');
const { uploadImageFile, safeUnlink, isCloudinaryConfigured } = require('../utils/cloudinaryUpload');

// @desc    Get all active deals
// @route   GET /api/deals
// @access  Public
const getDeals = async (req, res) => {
  try {
    const deals = await Deal.find({ isActive: true })
      .sort({ priority: -1, createdAt: -1 });

    res.json({
      success: true,
      count: deals.length,
      data: deals
    });
  } catch (error) {
    logger.error('Get deals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching deals'
    });
  }
};

// @desc    Get all deals (admin)
// @route   GET /api/deals/admin
// @access  Private/Admin
const getAllDeals = async (req, res) => {
  try {
    const deals = await Deal.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: deals.length,
      data: deals
    });
  } catch (error) {
    logger.error('Get all deals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching all deals'
    });
  }
};

// @desc    Create a deal
// @route   POST /api/deals
// @access  Private/Admin
const createDeal = async (req, res) => {
  try {
    // Handle image upload
    if (req.file) {
      if (isCloudinaryConfigured()) {
        req.body.image = await uploadImageFile(req.file.path, { folder: 'fast-food/deals' });
        await safeUnlink(req.file.path);
      } else {
        req.body.image = `/uploads/${req.file.filename}`;
      }
    }

    const deal = await Deal.create(req.body);

    res.status(201).json({
      success: true,
      data: deal
    });
  } catch (error) {
    logger.error('Create deal error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update a deal
// @route   PUT /api/deals/:id
// @access  Private/Admin
const updateDeal = async (req, res) => {
  try {
    // Handle image upload
    if (req.file) {
      if (isCloudinaryConfigured()) {
        req.body.image = await uploadImageFile(req.file.path, { folder: 'fast-food/deals' });
        await safeUnlink(req.file.path);
      } else {
        req.body.image = `/uploads/${req.file.filename}`;
      }
    }

    const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!deal) {
      return res.status(404).json({
        success: false,
        message: 'Deal not found'
      });
    }

    res.json({
      success: true,
      data: deal
    });
  } catch (error) {
    logger.error('Update deal error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a deal
// @route   DELETE /api/deals/:id
// @access  Private/Admin
const deleteDeal = async (req, res) => {
  try {
    const deal = await Deal.findByIdAndDelete(req.params.id);

    if (!deal) {
      return res.status(404).json({
        success: false,
        message: 'Deal not found'
      });
    }

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    logger.error('Delete deal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting deal'
    });
  }
};

module.exports = {
  getDeals,
  getAllDeals,
  createDeal,
  updateDeal,
  deleteDeal
};
