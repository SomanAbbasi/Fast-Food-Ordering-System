const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { logger } = require('../config/database');
const { compressUploadedImage } = require('./imageOptimizer');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

// Create upload middleware
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  },
  fileFilter: fileFilter
});

// Error handling middleware for uploads
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB'
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`
    });
  } else if (err) {
    logger.error('Upload error:', err);
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  next();
};

/**
 * Post-upload middleware that compresses uploaded images using sharp.
 * Place this AFTER multer upload middleware in the route chain.
 * Updates req.file / req.files with the optimized file paths.
 */
const compressAfterUpload = async (req, res, next) => {
  try {
    // Single file upload
    if (req.file) {
      const optimizedPath = await compressUploadedImage(req.file.path);
      if (optimizedPath !== req.file.path) {
        req.file.path = optimizedPath;
        req.file.filename = path.basename(optimizedPath);
      }
    }

    // Multiple file upload
    if (req.files) {
      const files = Array.isArray(req.files) ? req.files : Object.values(req.files).flat();
      for (const file of files) {
        const optimizedPath = await compressUploadedImage(file.path);
        if (optimizedPath !== file.path) {
          file.path = optimizedPath;
          file.filename = path.basename(optimizedPath);
        }
      }
    }

    next();
  } catch (err) {
    logger.error('Post-upload compression error:', err);
    next(); // Don't block the request if compression fails
  }
};

module.exports = {
  upload,
  handleUploadError,
  compressAfterUpload
};