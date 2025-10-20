// backend/createDemoUser.js - MySQL Version
import { initializeDatabase } from './models/index.js';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function createDemoUser() {
    try {
        console.log('🔄 Connecting to MySQL...');
        const dbInitialized = await initializeDatabase();

        if (!dbInitialized) {
            throw new Error('Failed to initialize database');
        }
        console.log('✅ Connected to MySQL');

        // Check if demo user already exists
        const existingUser = await User.findOne({ where: { email: 'demo@devsync.ai' } });
        if (existingUser) {
            console.log('ℹ️  Demo user already exists');
            process.exit(0);
        }

        console.log('👤 Creating demo user...');
        const demoUser = await User.create({
            name: 'Demo User',
            email: 'demo@devsync.ai',
            password: 'demo123'
        });

        console.log('✅ Demo user created successfully!');
        console.log('📧 Email: demo@devsync.ai');
        console.log('🔑 Password: demo123');
        console.log('🆔 User ID:', demoUser.id);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating demo user:', error.message);
        if (error.message.includes('Duplicate entry')) {
            console.log('ℹ️  Demo user already exists (duplicate key error)');
        } else if (error.message.includes('connect')) {
            console.log('💡 Connection failed - check MySQL server is running');
        } else if (error.message.includes('Access denied')) {
            console.log('💡 Access denied - check MySQL credentials in .env');
        }
        process.exit(1);
    }
}

createDemoUser();