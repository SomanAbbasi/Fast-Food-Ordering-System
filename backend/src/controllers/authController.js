const User = require('../models/User');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { generateToken, generateRefreshToken } = require('../middleware/auth');
const { logger } = require('../config/database');
const { sendPasswordResetEmail, sendEmailVerificationEmail, getFrontendUrl } = require('../utils/email');
const {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  accessCookieOptions,
  refreshCookieOptions,
  clearCookieOptions
} = require('../utils/cookies');
const { toSafeUser } = require('../utils/safeUser');
const { isServerless } = require('../utils/runtime');
const { uploadImageFile, safeUnlink, isCloudinaryConfigured } = require('../utils/cloudinaryUpload');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const VERIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000;

const sendVerificationEmail = async (user) => {
  const verificationToken = crypto.randomBytes(32).toString('hex');

  user.emailVerificationToken = hashToken(verificationToken);
  user.emailVerificationExpires = Date.now() + VERIFICATION_EXPIRY_MS;
  await user.save({ validateBeforeSave: false });

  try {
    const { sent } = await sendEmailVerificationEmail(user.email, user.name, verificationToken);
    return { sent, verificationToken: sent ? undefined : verificationToken };
  } catch (error) {
    logger.warn('Verification email send failed:', error.message);
    return { sent: false, verificationToken: process.env.NODE_ENV !== 'production' ? verificationToken : undefined };
  }
};

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, accessCookieOptions());
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
};

const getBoolean = (value, fallback) => {
  if (value === undefined || value === null) return fallback;
  return String(value).toLowerCase() === 'true';
};

const getOAuthFrontendUrl = () => {
  // LOCAL_DEV only applies when running the API locally — not on Vercel/serverless.
  // Otherwise production OAuth would send redirect_uri=localhost and cause redirect_uri_mismatch.
  if (!isServerless() && getBoolean(process.env.LOCAL_DEV, false)) {
    const local = process.env.CORS_ORIGIN_LOCAL || 'http://localhost:5173';
    return local.split(',')[0].trim().replace(/\/$/, '');
  }
  return getFrontendUrl();
};

const getGoogleRedirectUri = () => {
  if (process.env.GOOGLE_REDIRECT_URI) {
    return process.env.GOOGLE_REDIRECT_URI.replace(/\/$/, '');
  }
  return `${getOAuthFrontendUrl()}/api/auth/google/callback`;
};

const createGoogleOAuthClient = () =>
  new OAuth2Client({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: getGoogleRedirectUri(),
  });

const upsertGoogleUser = async (payload) => {
  const { email, name, sub: googleId, picture } = payload;

  if (!email || !googleId) {
    const err = new Error('Google account email is required');
    err.statusCode = 400;
    throw err;
  }

  let user = await User.findOne({ $or: [{ email }, { googleId }] }).select('+googleId +password');

  if (user?.isBlocked) {
    const err = new Error('Your account has been blocked');
    err.statusCode = 403;
    throw err;
  }

  if (!user) {
    user = await User.create({
      name: name || email.split('@')[0],
      email,
      googleId,
      isVerified: true,
      avatar: picture || 'default-avatar.png',
    });
  } else {
    let needsSave = false;
    if (!user.googleId) {
      user.googleId = googleId;
      needsSave = true;
    }
    if (!user.isVerified) {
      user.isVerified = true;
      needsSave = true;
    }
    if (picture && (!user.avatar || user.avatar === 'default-avatar.png')) {
      user.avatar = picture;
      needsSave = true;
    }
    if (needsSave) {
      await user.save({ validateBeforeSave: false });
    }
  }

  return user;
};

const issueGoogleSession = async (res, payload) => {
  const user = await upsertGoogleUser(payload);
  const accessToken = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshTokenHash = hashToken(refreshToken);
  user.refreshTokenExpires = new Date(Date.now() + refreshCookieOptions().maxAge);
  await user.save({ validateBeforeSave: false });
  setAuthCookies(res, accessToken, refreshToken);
  return user;
};

const clearAuthCookies = (res) => {
  res.clearCookie(ACCESS_COOKIE_NAME, clearCookieOptions());
  res.clearCookie(REFRESH_COOKIE_NAME, clearCookieOptions());
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      isVerified: false,
    });

    const verification = await sendVerificationEmail(user);

    // Generate tokens and persist refresh token hash
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshTokenHash = hashToken(refreshToken);
    user.refreshTokenExpires = new Date(Date.now() + refreshCookieOptions().maxAge);
    await user.save({ validateBeforeSave: false });

    setAuthCookies(res, token, refreshToken);

    res.status(201).json({
      success: true,
      message: 'Account created! Please check your email to confirm your address.',
      verificationEmailSent: verification.sent,
      data: {
        user: toSafeUser(user)
      },
      ...(verification.verificationToken && process.env.NODE_ENV !== 'production'
        ? { verificationToken: verification.verificationToken }
        : {}),
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).select('+password +refreshTokenHash +refreshTokenExpires');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked'
      });
    }

    // Check password (skip for Google-only accounts)
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google sign-in. Please continue with Google.'
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    let verificationEmailSent = false;
    if (!user.isVerified) {
      const verification = await sendVerificationEmail(user);
      verificationEmailSent = verification.sent;
    }

    // Generate tokens and persist refresh token hash
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshTokenHash = hashToken(refreshToken);
    user.refreshTokenExpires = new Date(Date.now() + refreshCookieOptions().maxAge);
    await user.save({ validateBeforeSave: false });

    setAuthCookies(res, token, refreshToken);

    res.json({
      success: true,
      message: verificationEmailSent
        ? 'Login successful. A confirmation email has been sent — please verify your email.'
        : 'Login successful',
      verificationEmailSent,
      data: {
        user: toSafeUser(user)
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.json({
      success: true,
      data: toSafeUser(user)
    });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) {
      updateData.address = typeof address === 'string' ? JSON.parse(address) : address;
    }

    if (req.file) {
      if (isCloudinaryConfigured()) {
        const cloudUrl = await uploadImageFile(req.file.path, { folder: 'fast-food/avatars' });
        await safeUnlink(req.file.path);
        if (!cloudUrl) {
          return res.status(500).json({
            success: false,
            message: 'Failed to upload image to cloud storage. Check Cloudinary credentials.',
          });
        }
        updateData.avatar = cloudUrl;
      } else if (isServerless()) {
        return res.status(503).json({
          success: false,
          message: 'Image upload is not available. Cloudinary must be configured in production.',
        });
      } else {
        updateData.avatar = req.file.filename;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No profile fields to update',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: toSafeUser(user),
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during profile update',
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.id).select('+password');
    
    // Check current password
    const isPasswordMatch = await user.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password and revoke sessions
    user.password = newPassword;
    user.refreshTokenHash = undefined;
    user.refreshTokenExpires = undefined;
    await user.save();
    clearAuthCookies(res);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password change'
    });
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    // Always return success to prevent email enumeration
    const genericResponse = {
      success: true,
      message: 'If an account exists with that email, a password reset link has been sent.'
    };

    if (!user) {
      return res.json(genericResponse);
    }

    if (!user.password) {
      return res.json({
        success: true,
        message: 'This account uses Google sign-in. Please continue with Google instead.'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    user.passwordResetToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.passwordResetExpires = Date.now() + 10 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    const { sent } = await sendPasswordResetEmail(user.email, resetToken);

    const response = { ...genericResponse };

    if (!sent && process.env.NODE_ENV !== 'production') {
      response.resetToken = resetToken;
    }

    res.json(response);
  } catch (error) {
    logger.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset request'
    });
  }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resetToken
// @access  Public
const resetPassword = async (req, res) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resetToken)
      .digest('hex');

    const user = await User.findOne({
      passwordResetToken: resetPasswordToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Set new password
    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    
    user.refreshTokenHash = undefined;
    user.refreshTokenExpires = undefined;
    await user.save();
    clearAuthCookies(res);

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset'
    });
  }
};

// @desc    Logout user (client-side token removal)
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    if (req.user?.id) {
      await User.findByIdAndUpdate(req.user.id, {
        $unset: { refreshTokenHash: 1, refreshTokenExpires: 1 }
      });
    }
  } catch (error) {
    logger.warn('Logout cleanup failed:', error);
  }

  clearAuthCookies(res);

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public (with refresh cookie)
const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing'
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    const user = await User.findById(decoded.id).select('+refreshTokenHash +refreshTokenExpires');
    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token revoked'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked'
      });
    }

    const refreshHash = hashToken(refreshToken);
    if (refreshHash !== user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token mismatch'
      });
    }

    if (user.refreshTokenExpires && user.refreshTokenExpires.getTime() < Date.now()) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token expired'
      });
    }

    const newAccessToken = generateToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);
    user.refreshTokenHash = hashToken(newRefreshToken);
    user.refreshTokenExpires = new Date(Date.now() + refreshCookieOptions().maxAge);
    await user.save({ validateBeforeSave: false });

    setAuthCookies(res, newAccessToken, newRefreshToken);

    return res.json({
      success: true,
      message: 'Session refreshed',
      data: {
        user: toSafeUser(user)
      }
    });
  } catch (error) {
    logger.error('Refresh token error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during refresh'
    });
  }
};

// @desc    Get user favorites
// @route   GET /api/auth/favorites
// @access  Private
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('favorites');
    
    res.status(200).json({
      success: true,
      data: user.favorites
    });
  } catch (error) {
    logger.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching favorites'
    });
  }
};

// @desc    Toggle favorite
// @route   POST /api/auth/favorites/:foodId
// @access  Private
const toggleFavorite = async (req, res) => {
  try {
    const { foodId } = req.params;
    const user = await User.findById(req.user.id);
    
    // Check if food item exists
    const foodItem = await require('../models/FoodItem').findById(foodId);
    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    const isFavorite = user.favorites.includes(foodId);
    
    if (isFavorite) {
      user.favorites = user.favorites.filter(id => id.toString() !== foodId);
    } else {
      user.favorites.push(foodId);
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: isFavorite ? 'Removed from favorites' : 'Added to favorites',
      isFavorite: !isFavorite
    });
  } catch (error) {
    logger.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating favorites'
    });
  }
};

// @desc    Google OAuth sign-in (ID token)
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential is required'
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        success: false,
        message: 'Google sign-in is not configured'
      });
    }

    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const user = await issueGoogleSession(res, ticket.getPayload());

    res.json({
      success: true,
      message: 'Google sign-in successful',
      data: {
        user: toSafeUser(user)
      }
    });
  } catch (error) {
    logger.error('Google auth error:', error);
    const status = error.statusCode || 401;
    res.status(status).json({
      success: false,
      message: error.message || 'Google sign-in failed. Please try again.'
    });
  }
};

// @desc    Start Google OAuth (browser redirect — no JavaScript origins needed)
// @route   GET /api/auth/google
// @access  Public
const googleRedirect = (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({
      success: false,
      message: 'Google sign-in is not configured',
    });
  }

  try {
    const client = createGoogleOAuthClient();
    const redirectUri = getGoogleRedirectUri();
    logger.info('Google OAuth redirect', { redirectUri });
    const authUrl = client.generateAuthUrl({
      access_type: 'online',
      scope: ['openid', 'email', 'profile'],
      prompt: 'select_account',
    });
    return res.redirect(authUrl);
  } catch (error) {
    logger.error('Google redirect error:', error);
    return res.redirect(`${getOAuthFrontendUrl()}/login?google_error=config`);
  }
};

// @desc    Google OAuth callback
// @route   GET /api/auth/google/callback
// @access  Public
const googleCallback = async (req, res) => {
  const frontendUrl = getOAuthFrontendUrl();

  try {
    const { code, error } = req.query;

    if (error || !code) {
      return res.redirect(`${frontendUrl}/login?google_error=denied`);
    }

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return res.redirect(`${frontendUrl}/login?google_error=config`);
    }

    const client = createGoogleOAuthClient();
    const { tokens } = await client.getToken(String(code));
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    await issueGoogleSession(res, ticket.getPayload());

    return res.redirect(`${frontendUrl}/?google=success`);
  } catch (err) {
    logger.error('Google callback error:', err);
    return res.redirect(`${frontendUrl}/login?google_error=failed`);
  }
};

// @desc    Verify email address
// @route   GET /api/auth/verify-email/:token
// @access  Public
const verifyEmail = async (req, res) => {
  try {
    const hashedToken = hashToken(req.params.token);

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification link',
      });
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Email verified successfully! You can now sign in.',
      data: {
        user: toSafeUser(user),
      },
    });
  } catch (error) {
    logger.error('Verify email error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during email verification',
    });
  }
};

// @desc    Resend email verification
// @route   POST /api/auth/resend-verification
// @access  Private
const resendVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.isVerified) {
      return res.json({
        success: true,
        message: 'Your email is already verified',
        alreadyVerified: true,
      });
    }

    const verification = await sendVerificationEmail(user);

    const response = {
      success: true,
      message: 'Confirmation email sent! Please check your inbox.',
      verificationEmailSent: verification.sent,
    };

    if (!verification.sent && process.env.NODE_ENV !== 'production') {
      response.verificationToken = verification.verificationToken;
    }

    res.json(response);
  } catch (error) {
    logger.error('Resend verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending verification email',
    });
  }
};

module.exports = {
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
  resendVerification,
};