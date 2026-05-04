const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  refresh,
  getFavorites,
  toggleFavorite
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { upload, compressAfterUpload } = require('../middleware/upload');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema
} = require('../validators/auth');

// Routes
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', authLimiter, refresh);
router.get('/me', protect, getMe);
router.put('/update-profile', protect, upload.single('avatar'), compressAfterUpload, validate(updateProfileSchema), updateProfile);
router.put('/change-password', protect, validate(changePasswordSchema), changePassword);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.put('/reset-password/:resetToken', authLimiter, validate(resetPasswordSchema), resetPassword);
router.post('/logout', protect, logout);

// Favorites routes
router.get('/favorites', protect, getFavorites);
router.post('/favorites/:foodId', protect, toggleFavorite);

module.exports = router;