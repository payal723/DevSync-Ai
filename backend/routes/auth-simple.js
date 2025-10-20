// routes/auth-simple.js - Working Auth Routes
import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sequelize } from '../config/database.js';
import Activity from '../models/Activity.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'devsync-secret-key-change-in-production';

// Helper function to check MySQL connection
async function checkConnection() {
    try {
        await sequelize.authenticate();
        return true;
    } catch (error) {
        throw new Error('Database not connected: ' + error.message);
    }
}

// Register endpoint
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Basic validation
        if (!name || !email || !password) {
            return res.status(400).json({
                error: 'Name, email, and password are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                error: 'Password must be at least 6 characters'
            });
        }

        // Check database connection
        await checkConnection();

        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Create user
        const savedUser = await User.create({ name, email, password });
        console.log('✅ User registered:', savedUser.id);

        // Log activity
        try {
            await Activity.create({
                type: 'auth',
                action: 'Register',
                detail: `New user registered: ${name}`,
                user: name
            });
        } catch (activityError) {
            console.warn('Failed to log activity:', activityError.message);
        }

        // Generate token
        const token = jwt.sign(
            { id: savedUser.id, email: savedUser.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            token,
            user: {
                id: savedUser.id,
                name: savedUser.name,
                email: savedUser.email
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            error: 'Registration failed',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Login endpoint
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Basic validation
        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        // Check database connection
        await checkConnection();

        // Find user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        console.log('✅ Login successful:', user.name);

        // Log activity
        try {
            await Activity.create({
                type: 'auth',
                action: 'Login',
                detail: `User logged in: ${user.name}`,
                user: user.name
            });
        } catch (activityError) {
            console.warn('Failed to log activity:', activityError.message);
        }

        // Generate token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            error: 'Login failed',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Verify token endpoint
router.get('/verify', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        await checkConnection();

        const user = await User.findByPk(decoded.id, {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        res.json({ success: true, user });
    } catch (error) {
        console.error('Token verification error:', error);
        res.status(401).json({ error: 'Invalid token' });
    }
});

export default router;