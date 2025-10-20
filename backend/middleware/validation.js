// middleware/validation.js - Input Validation & Sanitization
import { body, query, param, validationResult } from 'express-validator';
import { AppError } from './errorHandler.js';
import DOMPurify from 'isomorphic-dompurify';

// Validation result handler
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => error.msg);
        throw new AppError(errorMessages.join(', '), 400);
    }
    next();
};

// Sanitize HTML content
export const sanitizeHtml = (content) => {
    return DOMPurify.sanitize(content, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
        ALLOWED_ATTR: ['href']
    });
};

// Auth validation rules
export const validateLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    handleValidationErrors
];

export const validateRegister = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters')
        .matches(/^[a-zA-Z\s]+$/)
        .withMessage('Name can only contain letters and spaces'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    handleValidationErrors
];

// Knowledge card validation
export const validateKnowledgeCard = [
    body('title')
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage('Title is required and must be less than 200 characters')
        .customSanitizer(sanitizeHtml),
    body('type')
        .isIn(['commit', 'slack', 'email', 'doc', 'meeting'])
        .withMessage('Invalid card type'),
    body('author')
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Author is required and must be less than 100 characters')
        .customSanitizer(sanitizeHtml),
    body('summary')
        .trim()
        .isLength({ min: 1, max: 500 })
        .withMessage('Summary is required and must be less than 500 characters')
        .customSanitizer(sanitizeHtml),
    body('content')
        .trim()
        .isLength({ min: 1, max: 5000 })
        .withMessage('Content is required and must be less than 5000 characters')
        .customSanitizer(sanitizeHtml),
    body('importance')
        .isInt({ min: 1, max: 5 })
        .withMessage('Importance must be between 1 and 5'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array'),
    handleValidationErrors
];

// Chat validation
export const validateChatQuery = [
    body('query')
        .trim()
        .isLength({ min: 1, max: 1000 })
        .withMessage('Query is required and must be less than 1000 characters')
        .customSanitizer(sanitizeHtml),
    handleValidationErrors
];

// Query parameter validation
export const validatePagination = [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    query('skip')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Skip must be a non-negative integer'),
    handleValidationErrors
];

export const validateSearch = [
    query('search')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Search query must be less than 100 characters')
        .customSanitizer(sanitizeHtml),
    query('type_filter')
        .optional()
        .isIn(['all', 'commit', 'slack', 'email', 'doc', 'meeting', 'query', 'upload', 'generated'])
        .withMessage('Invalid filter type'),
    handleValidationErrors
];

// File upload validation
export const validateFileUpload = (req, res, next) => {
    if (!req.file && !req.files) {
        throw new AppError('No file uploaded', 400);
    }

    const allowedTypes = ['.json', '.csv', '.txt', '.md'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    const files = req.files || [req.file];

    for (const file of files) {
        const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));

        if (!allowedTypes.includes(fileExtension)) {
            throw new AppError(`File type ${fileExtension} not allowed. Allowed types: ${allowedTypes.join(', ')}`, 400);
        }

        if (file.size > maxSize) {
            throw new AppError(`File ${file.originalname} is too large. Maximum size is 10MB`, 400);
        }
    }

    next();
};