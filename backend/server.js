


require('dotenv').config();
const app = require('./src/app');
const { connectDB, logger } = require('./src/config/database');

const PORT = process.env.PORT || 5000;
const DB_RETRY_MS = Number(process.env.DB_RETRY_MS || 10000);

// ----------------------------
// Handle uncaught exceptions
// ----------------------------
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...');
  logger.error(err.stack || err);
  process.exit(1);
});

// ----------------------------
// Start server immediately, retry DB in background
// ----------------------------
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

const connectWithRetry = async () => {
  try {
    logger.info('Connecting to MongoDB...');
    await connectDB();
    logger.info('Database connected successfully');
  } catch (error) {
    logger.error(`MongoDB connection failed. Retrying in ${DB_RETRY_MS}ms...`);
    setTimeout(connectWithRetry, DB_RETRY_MS);
  }
};

connectWithRetry();

// ----------------------------
// Handle unhandled promise rejections
// ----------------------------
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION!');
  logger.error(err.stack || err);
});

// ----------------------------
// Graceful shutdown for SIGTERM
// ----------------------------
process.on('SIGTERM', () => {
  logger.info('SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

/*
require('dotenv').config();
const app = require('./src/app');
const { connectDB, logger } = require('./src/config/database');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION!  Shutting down...');
  // Log full stack/details (winston Console transport is enabled in development)
  logger.error(err);
  process.exit(1);
});

// Connect to database
connectDB();

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION!  Shutting down...');
  logger.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

module.exports = server;
*/