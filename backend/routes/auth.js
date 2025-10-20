// routes/auth.js
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'devsync-secret-key-change-in-production';

// Register
router.post('/register', async (req, res) => {
    try {
        console.log('📝 Registration attempt for:', req.body.email);
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }

        // Check MongoDB connection
        if (mongoose.connection.readyState !== 1) {
            console.error('❌ MongoDB not connected, state:', mongoose.connection.readyState);
            return res.status(500).json({ error: 'Database connection error' });
        }

        console.log('🔍 Checking if user exists:', email);
        // Check if user already exists
        const existingUser = await User.findOne({ email }).maxTimeMS(5000);
        if (existingUser) {
            console.log('❌ User already exists:', email);
            return res.status(400).json({ error: 'Email already registered' });
        }

        console.log('✅ Creating new user:', email);
        // Create new user
        const user = new User({ name, email, password });
        await user.save();

        console.log('✅ User created, generating token');
        // Generate token
        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
            expiresIn: '7d'
        });

        console.log('✅ Registration successful for:', email);
        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        if (error.name === 'MongooseError' || error.name === 'MongoError') {
            res.status(500).json({ error: 'Database connection timeout. Please try again.' });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        console.log('🔐 Login attempt for:', req.body.email);
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Check MongoDB connection
        if (mongoose.connection.readyState !== 1) {
            console.error('❌ MongoDB not connected, state:', mongoose.connection.readyState);
            return res.status(500).json({ error: 'Database connection error' });
        }

        console.log('🔍 Looking for user:', email);
        // Find user with timeout
        const user = await User.findOne({ email }).maxTimeMS(5000);
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        console.log('✅ User found, checking password');
        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            console.log('❌ Invalid password for:', email);
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        console.log('✅ Password valid, generating token');
        // Generate token
        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
            expiresIn: '7d'
        });

        console.log('✅ Login successful for:', email);
        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('❌ Login error:', error);
        if (error.name === 'MongooseError' || error.name === 'MongoError') {
            res.status(500).json({ error: 'Database connection timeout. Please try again.' });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

// Verify token
router.get('/verify', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        res.json({ success: true, user });
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

export default router;