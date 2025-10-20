// middleware/security.js - Security Middleware
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';
import { AppError } from './errorHandler.js';

// Rate limiting configurations
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 login attempts per windowMs
    message: {
        error: 'Too many login attempts from this IP, please try again after 15 minutes.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // limit each IP to 20 uploads per hour
    message: {
        error: 'Too many file uploads from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const chatLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit each IP to 10 chat queries per minute
    message: {
        error: 'Too many chat queries, please slow down.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// CORS configuration
export const corsOptions = {
    origin: function (origin, callback) {
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:5173',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:5173'
        ];

        // Allow requests with no origin (mobile apps, etc.)
        if (!origin) return callback(null, true);

        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new AppError('Not allowed by CORS', 403));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200
};

// Helmet security configuration
export const helmetConfig = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
        },
    },
    crossOriginEmbedderPolicy: false
});

// Request size limiter
export const requestSizeLimiter = (req, res, next) => {
    const maxSize = 50 * 1024 * 1024; // 50MB for file uploads

    if (req.headers['content-length'] && parseInt(req.headers['content-length']) > maxSize) {
        throw new AppError('Request entity too large', 413);
    }

    next();
};

// IP whitelist/blacklist (if needed)
export const ipFilter = (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress;

    // Add IP filtering logic here if needed
    // const blacklistedIPs = ['192.168.1.100'];
    // if (blacklistedIPs.includes(clientIP)) {
    //   throw new AppError('Access denied', 403);
    // }

    next();
};

// Request logging for security monitoring
export const securityLogger = (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const logData = {
            method: req.method,
            url: req.url,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            statusCode: res.statusCode,
            duration,
            timestamp: new Date().toISOString()
        };

        // Log suspicious activity
        if (res.statusCode >= 400 || duration > 5000) {
            console.log('Security Alert:', logData);
        }
    });

    next();
};