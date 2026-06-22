const mongoose = require('mongoose');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({ format: winston.format.simple() }));
}

const connectDB = async () => {
  try {
    const mongoUri =
      process.env.NODE_ENV === 'production'
        ? process.env.MONGODB_URI_PRODUCTION
        : process.env.MONGODB_URI_LOCAL;

    if (!mongoUri) throw new Error('MongoDB connection string missing.');

    // Reuse connection across Vercel serverless invocations
    if (global.mongoose?.conn) {
      return global.mongoose.conn;
    }

    if (!global.mongoose) {
      global.mongoose = { conn: null, promise: null };
    }

    if (!global.mongoose.promise) {
      console.log('NODE_ENV:', process.env.NODE_ENV);
      console.log('Mongo URI configured:', Boolean(mongoUri));

      global.mongoose.promise = mongoose
        .connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
          serverSelectionTimeoutMS: 10000,
          socketTimeoutMS: 45000,
          maxPoolSize: 10,
          minPoolSize: 1,
          maxIdleTimeMS: 30000,
        })
        .then((conn) => {
          logger.info(`MongoDB Connected: ${conn.connection.host}`);
          return conn;
        });
    }

    global.mongoose.conn = await global.mongoose.promise;
    return global.mongoose.conn;
  } catch (error) {
    if (error && error.code === 'ETIMEOUT' && error.syscall === 'queryTxt') {
      logger.error('MongoDB DNS TXT lookup timed out. Consider using non-SRV connection string (mongodb://...) for this network.');
    }
    console.error('Database connection error:', error);
    logger.error('Database connection error:', error);
    throw error;
  }
};

module.exports = { connectDB, logger };




/*
const mongoose = require('mongoose');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || process.env.MONGODB_URI_PRODUCTION, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error('Database connection error:', error);
    process.exit(1);
  }
};

module.exports = { connectDB, logger };

*/