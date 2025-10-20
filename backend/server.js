// server.js - Robust Production-Ready Server
import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import { initializeDatabase } from './models/index.js';

// Import robust middleware
import { errorHandler, notFound, logger, asyncHandler } from './middleware/errorHandler.js';
import {
    generalLimiter,
    authLimiter,
    uploadLimiter,
    chatLimiter,
    corsOptions,
    helmetConfig,
    requestSizeLimiter,
    securityLogger
} from './middleware/security.js';
import { checkDatabaseHealth, connectWithRetry, monitorDatabasePerformance } from './middleware/database.js';
import cacheManager from './utils/cache.js';
import healthChecker from './utils/healthCheck.js';

// Import routes
import authRoutes from './routes/auth-simple.js';
import knowledgeRoutes from './routes/knowledge.js';
import chatRoutes from './routes/chat.js';
import uploadRoutes from './routes/upload.js';
import activityRoutes from './routes/activity.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Create necessary directories
const createDirectories = async () => {
    const dirs = ['logs', 'temp', 'uploads'];
    for (const dir of dirs) {
        try {
            await fs.access(dir);
        } catch {
            await fs.mkdir(dir, { recursive: true });
            logger.info(`Created directory: ${dir}`);
        }
    }
};

// Graceful shutdown handler
const gracefulShutdown = (signal) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    server.close(async () => {
        logger.info('HTTP server closed');

        try {
            // Close database connections
            const { sequelize } = await import('./config/database.js');
            await sequelize.close();
            logger.info('Database connections closed');

            // Clear caches
            cacheManager.flush();
            logger.info('Caches cleared');

            logger.info('Graceful shutdown completed');
            process.exit(0);
        } catch (error) {
            logger.error('Error during shutdown:', error);
            process.exit(1);
        }
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
    }, 30000);
};

// Initialize application
const initializeApp = async () => {
    try {
        // Create directories
        await createDirectories();

        // Security middleware (applied first)
        app.use(helmetConfig);
        app.use(securityLogger);
        app.use(requestSizeLimiter);

        // CORS
        const cors = (await import('cors')).default;
        app.use(cors(corsOptions));

        // Body parsing
        app.use(express.json({ limit: '10mb' }));
        app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // Trust proxy for rate limiting
        app.set('trust proxy', 1);

        // General rate limiting
        app.use(generalLimiter);

        // Database performance monitoring
        app.use(monitorDatabasePerformance);

        // Initialize database with retry logic
        logger.info('🔄 Initializing database...');
        await connectWithRetry();
        const dbInitialized = await initializeDatabase();

        if (!dbInitialized) {
            throw new Error('Database initialization failed');
        }

        logger.info('✅ Database initialized successfully');

        // Warm cache
        await cacheManager.warmCache();

        // Routes with specific rate limiting
        app.use('/api/auth', authLimiter, authRoutes);
        app.use('/api/knowledge', checkDatabaseHealth, knowledgeRoutes);
        app.use('/api/chat', chatLimiter, checkDatabaseHealth, chatRoutes);
        app.use('/api/upload', uploadLimiter, checkDatabaseHealth, uploadRoutes);
        app.use('/api/activity', checkDatabaseHealth, activityRoutes);

        // Root endpoint
        app.get('/', (req, res) => {
            res.json({
                message: 'DevSync AI API - Robust Edition',
                version: '2.0.0',
                status: 'active',
                environment: NODE_ENV,
                uptime: `${Math.floor(process.uptime())}s`
            });
        });

        // Comprehensive health check
        app.get('/health', asyncHandler(async (req, res) => {
            const health = await healthChecker.runAllChecks();
            const statusCode = health.status === 'healthy' ? 200 :
                health.status === 'warning' ? 200 : 503;
            res.status(statusCode).json(health);
        }));

        // Individual health checks
        app.get('/health/:check', asyncHandler(async (req, res) => {
            const result = await healthChecker.runCheck(req.params.check);
            const statusCode = result.status === 'healthy' ? 200 : 503;
            res.status(statusCode).json(result);
        }));

        // Cache statistics
        app.get('/cache/stats', (req, res) => {
            res.json(cacheManager.getStatistics());
        });

        // Cache management
        app.delete('/cache', (req, res) => {
            cacheManager.flush();
            res.json({ message: 'All caches cleared' });
        });

        // Database test endpoint
        app.get('/test-db', asyncHandler(async (req, res) => {
            const { sequelize } = await import('./config/database.js');
            const User = (await import('./models/User.js')).default;

            await sequelize.authenticate();
            const userCount = await User.count();

            res.json({
                status: 'Database connected',
                userCount,
                dbType: 'SQLite',
                database: sequelize.getDatabaseName() || 'devsync.db',
                dialect: sequelize.getDialect()
            });
        }));

        // 404 handler
        app.use(notFound);

        // Global error handler
        app.use(errorHandler);

        return app;
    } catch (error) {
        logger.error('Failed to initialize application:', error);
        process.exit(1);
    }
};

// Start the application
const startServer = async () => {
    try {
        const app = await initializeApp();

        const server = app.listen(PORT, () => {
            logger.info(`🚀 Server running on http://localhost:${PORT}`);
            logger.info(`📊 Health check: http://localhost:${PORT}/health`);
            logger.info(`🔧 Environment: ${NODE_ENV}`);
            logger.info(`💾 Cache enabled: ${cacheManager ? 'Yes' : 'No'}`);
        });

        // Start health monitoring
        healthChecker.startMonitoring(60000); // Check every minute

        // Graceful shutdown handlers
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            logger.error('Uncaught Exception:', error);
            gracefulShutdown('UNCAUGHT_EXCEPTION');
        });

        process.on('unhandledRejection', (reason, promise) => {
            logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
            gracefulShutdown('UNHANDLED_REJECTION');
        });

        return server;
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Start the server
const server = await startServer();