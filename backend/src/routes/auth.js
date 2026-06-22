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
  toggleFavorite,
  googleAuth,
  googleRedirect,
  googleCallback,
  verifyEmail,
  resendVerification
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { upload, compressAfterUpload, handleUploadError } = require('../middleware/upload');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  googleAuthSchema,
  verifyEmailSchema
} = require('../validators/auth');

// Routes
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/google', googleRedirect);
router.get('/google/callback', googleCallback);
router.post('/google', authLimiter, validate(googleAuthSchema), googleAuth);
router.post('/refresh', authLimiter, refresh);
router.get('/me', protect, getMe);
router.put(
  '/update-profile',
  protect,
  (req, res, next) => {
    upload.single('avatar')(req, res, (err) => {
      if (err) return handleUploadError(err, req, res, next);
      return next();
    });
  },
  compressAfterUpload,
  validate(updateProfileSchema),
  updateProfile
);
router.put('/change-password', protect, validate(changePasswordSchema), changePassword);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.put('/reset-password/:resetToken', authLimiter, validate(resetPasswordSchema), resetPassword);
router.get('/verify-email/:token', authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post('/resend-verification', protect, authLimiter, resendVerification);
router.post('/logout', protect, logout);

// Favorites routes
router.get('/favorites', protect, getFavorites);
router.post('/favorites/:foodId', protect, toggleFavorite);

module.exports = router;