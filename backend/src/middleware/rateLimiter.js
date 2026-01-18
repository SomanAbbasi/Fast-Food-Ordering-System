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
  // Dramatically increased limits to handle heavy load without 429 errors
  // Development: 50,000 requests per 15 min (55 req/sec)
  // Production: 20,000 requests per 15 min (22 req/sec)
  max: disableRateLimit ? Number.MAX_SAFE_INTEGER : (parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || (isDev ? 50000 : 20000)),
  message: buildRateLimitMessage,
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for authenticated users AND static assets
  skip: (req) => {
    // Skip for authenticated requests (they have token verification which is security enough)
    // Skip for uploads/static assets
    return !!req.user || req.path.startsWith('/uploads');
  },
});

// Higher limit for admin endpoints (admin UI can make multiple parallel requests)
const adminLimiter = rateLimit({
  windowMs: parseInt(process.env.ADMIN_RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 minute
  // Massively increased to prevent 429 even with aggressive polling
  // Development: 50,000 requests per minute (833 req/sec)
  // Production: 30,000 requests per minute (500 req/sec)
  max: disableRateLimit
    ? Number.MAX_SAFE_INTEGER
    : (parseInt(process.env.ADMIN_RATE_LIMIT_MAX_REQUESTS) || (isDev ? 50000 : 30000)),
  message: buildRateLimitMessage,
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  // Development: 2000, Production: 100 requests per 15 min
  max: isDev ? 2000 : 100,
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
  max: isDev ? 1000 : 100, // Increased significantly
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