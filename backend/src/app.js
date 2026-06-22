const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const path = require('path');
const mongoose = require('mongoose');
const { logger } = require('./config/database');
const { apiLimiter } = require('./middleware/rateLimiter');
const { sanitizeInput } = require('./middleware/validation');
const { imageOptimizer } = require('./middleware/imageOptimizer');

// Import routes
const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const staffRoutes = require('./routes/staff');
const reviewRoutes = require('./routes/reviews');
const dealRoutes = require('./routes/deals');
const categoryRoutes = require('./routes/category');
const foodRoutes = require('./routes/food');

const app = express();

// Required for secure cookies behind reverse proxies (Vercel, etc.)
app.set('trust proxy', 1);

// ----------------------------
// Security & Performance
// ----------------------------
app.use(compression());
app.use(cookieParser());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        scriptSrc: ["'self'", "https://accounts.google.com"],
        connectSrc: ["'self'", "https://accounts.google.com"],
        frameSrc: ["'self'", "https://accounts.google.com"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
      },
    },
    crossOriginResourcePolicy: { policy: "cross-origin" },
    hsts: { maxAge: 31536000, includeSubDomains: false },
  })
);

// ----------------------------
// CORS configuration (auto)
// Support multiple origins by splitting comma-separated values
const getBooleanEnv = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
};

const parseOriginList = (value, fallback = []) => {
  if (!value) return fallback;
  return value.split(',').map((o) => o.trim()).filter(Boolean);
};

const getOrigins = () => {
  const origins = new Set();

  if (process.env.NODE_ENV === 'production') {
    parseOriginList(process.env.CORS_ORIGIN_PRODUCTION).forEach((o) => origins.add(o));
  } else {
    parseOriginList(process.env.CORS_ORIGIN_LOCAL, ['http://localhost:5173']).forEach((o) =>
      origins.add(o)
    );
  }

  // LOCAL_DEV=true: run production config locally — still allow localhost origins
  if (getBooleanEnv(process.env.LOCAL_DEV, false)) {
    parseOriginList(process.env.CORS_ORIGIN_LOCAL, [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
    ]).forEach((o) => origins.add(o));
  }

  return [...origins];
};

const allowedOrigins = getOrigins();

console.log('Allowed Origins:', allowedOrigins);
console.log('NODE_ENV:', process.env.NODE_ENV)

const corsOptions = {
  origin: function (origin, callback) {
    // Allow Postman / server-to-server requests (no origin)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`Blocked by CORS: ${origin} (allowed: ${allowedOrigins.join(', ')})`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));


// ----------------------------
// Static file serving (uploads)
// Keep this BEFORE rate limiting & API 404 handler.
// Supports both:
// - /api/uploads/<filename>
// - /uploads/<filename>
// ----------------------------
const uploadsDir = path.join(__dirname, '..', 'uploads');
app.use(
  '/api/uploads',
  imageOptimizer,
  express.static(uploadsDir, {
    maxAge: '30d',
    immutable: true,
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      // Add Vary header for content negotiation
      res.setHeader('Vary', 'Accept');
      // Add cache-control for images
      if (/\.(jpg|jpeg|png|webp|avif|gif)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
      }
    },
  })
);
app.use(
  '/uploads',
  imageOptimizer,
  express.static(uploadsDir, {
    maxAge: '30d',
    immutable: true,
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      res.setHeader('Vary', 'Accept');
      if (/\.(jpg|jpeg|png|webp|avif|gif)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
      }
    },
  })
);




// ----------------------------
// Rate limiting
// ----------------------------
const disableRateLimit =
  String(process.env.DISABLE_RATE_LIMIT || '').toLowerCase() === 'true';

if (!disableRateLimit) {
  const { adminLimiter } = require('./middleware/rateLimiter');
  app.use('/api/admin', adminLimiter);
}

app.use('/api/', apiLimiter);

// ----------------------------
// Body parsing & sanitization
// ----------------------------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeInput);

// Return API 503 when DB is disconnected to avoid proxy-level 502/503 responses.
app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) return next();
  if (req.path === '/api/health' || req.path === '/api/ready') return next();
  if (mongoose.connection.readyState === 1) return next();

  return res.status(503).json({
    success: false,
    message: 'Service temporarily unavailable. Database is reconnecting.',
  });
});

// ----------------------------
// API Routes
// ----------------------------
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/menu', foodRoutes);

// ----------------------------
// Health check
// ----------------------------
const getDbState = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return states[mongoose.connection.readyState] || 'unknown';
};

app.get('/api/health', (req, res) => {
  const dbState = getDbState();

  res.json({
    success: dbState === 'connected',
    status: 'ok',
    message: 'API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      state: dbState,
      host: mongoose.connection.host || null,
      name: mongoose.connection.name || null,
    },
  });
});

// Readiness check for uptime monitors and deployments.
app.get('/api/ready', (req, res) => {
  const dbState = getDbState();
  const isReady = dbState === 'connected';

  return res.status(isReady ? 200 : 503).json({
    success: isReady,
    status: isReady ? 'ready' : 'not_ready',
    timestamp: new Date().toISOString(),
    database: {
      state: dbState,
    },
  });
});

// ----------------------------
// 404 Handler for API
// ----------------------------
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
  });
});

// ----------------------------
// Global Error Handler
// ----------------------------
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size is 5MB',
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      success: false,
      message: 'Too many files uploaded. Maximum is 5 files',
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

module.exports = app;