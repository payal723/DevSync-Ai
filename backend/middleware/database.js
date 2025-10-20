// middleware/database.js - Database Health & Connection Management
import { sequelize } from '../config/database.js';
import { logger, AppError } from './errorHandler.js';

// Database health check
export const checkDatabaseHealth = async (req, res, next) => {
    try {
        await sequelize.authenticate();
        next();
    } catch (error) {
        logger.error('Database health check failed:', error);
        throw new AppError('Database unavailable', 503);
    }
};

// Database connection retry logic
export const connectWithRetry = async (maxRetries = 5, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            await sequelize.authenticate();
            logger.info('Database connected successfully');
            return true;
        } catch (error) {
            logger.warn(`Database connection attempt ${i + 1} failed:`, error.message);

            if (i === maxRetries - 1) {
                logger.error('Max database connection retries reached');
                throw new AppError('Database connection failed after multiple attempts', 503);
            }

            await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
    }
};

// Transaction wrapper
export const withTransaction = (callback) => {
    return async (req, res, next) => {
        const transaction = await sequelize.transaction();
        req.transaction = transaction;

        try {
            await callback(req, res, next);
            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            next(error);
        }
    };
};

// Database performance monitoring
export const monitorDatabasePerformance = (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;

        if (duration > 1000) { // Log slow queries (>1s)
            logger.warn('Slow database operation detected:', {
                url: req.url,
                method: req.method,
                duration,
                timestamp: new Date().toISOString()
            });
        }
    });

    next();
};