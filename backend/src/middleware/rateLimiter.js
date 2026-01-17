const rateLimit = require('express-rate-limit');

const buildRateLimitMessage = (req, res) => {
  const retryAfterSeconds = Math.ceil((res?.rateLimit?.resetTime - Date.now()) / 1000) || null;
  return {
    success: false,
    message: 'Too many requests from this IP, please try again later',
    retryAfterSeconds,
  };
};

// General API rate limiter
const isDev = (process.env.NODE_ENV || 'development') === 'development';
const disableRateLimit = String(process.env.DISABLE_RATE_LIMIT || '').toLowerCase() === 'true';

const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  // In development you may want to disable limits entirely.
  max: disableRateLimit ? Number.MAX_SAFE_INTEGER : (parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || (isDev ? 2000 : 300)),
  message: buildRateLimitMessage,
  standardHeaders: true,
  legacyHeaders: false,
});

// Higher limit for admin endpoints (admin UI can make multiple parallel requests)
const adminLimiter = rateLimit({
  windowMs: parseInt(process.env.ADMIN_RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 minute
  max: disableRateLimit
    ? Number.MAX_SAFE_INTEGER
    : (parseInt(process.env.ADMIN_RATE_LIMIT_MAX_REQUESTS) || (isDev ? 5000 : 1000)), // Increased to 1000 for production
  message: buildRateLimitMessage,
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later'
  },
  skipSuccessfulRequests: true, // Don't count successful requests
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for order creation
const orderLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 orders per minute
  message: {
    success: false,
    message: 'Too many orders, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  apiLimiter,
  adminLimiter,
  authLimiter,
  orderLimiter
};