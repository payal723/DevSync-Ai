// backend/createDemoUser.js
import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function createDemoUser() {
    await mongoose.connect(process.env.MONGODB_URL);
    
    const demoUser = new User({
        name: 'Demo User',
        email: 'demo@devsync.ai',
        password: 'demo123'
    });
    
    await demoUser.save();
    console.log('✅ Demo user created!');
    process.exit(0);
}

createDemoUser();