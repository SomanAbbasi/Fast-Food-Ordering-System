


require('dotenv').config();
const app = require('./src/app');
const { connectDB, logger } = require('./src/config/database');

const PORT = process.env.PORT || 5000;

// ----------------------------
// Handle uncaught exceptions
// ----------------------------
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...');
  logger.error(err.stack || err);
  process.exit(1);
});

// ----------------------------
// Start server only after DB is connected
// ----------------------------
(async () => {
  try {
    logger.info('Connecting to MongoDB...');
    await connectDB(); // wait for DB connection
    logger.info('Database connected successfully');

    const server = app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    // ----------------------------
    // Handle unhandled promise rejections
    // ----------------------------
    process.on('unhandledRejection', (err) => {
      logger.error('UNHANDLED REJECTION! Shutting down...');
      logger.error(err.stack || err);

      server.close(() => {
        process.exit(1);
      });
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
  } catch (error) {
    logger.error('Failed to start server:', error.stack || error);
    process.exit(1);
  }
})();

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