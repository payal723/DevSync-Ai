// test-auth.js - Direct authentication test
import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function testAuth() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 10000,
        });
        console.log('✅ Connected to MongoDB');

        // Test 1: Check if demo user exists
        console.log('🔍 Looking for demo user...');
        const demoUser = await User.findOne({ email: 'demo@devsync.ai' });
        if (demoUser) {
            console.log('✅ Demo user found:', demoUser.name);
        } else {
            console.log('❌ Demo user not found');
        }

        // Test 2: Try to create a test user
        console.log('📝 Testing user creation...');
        const testEmail = `test-${Date.now()}@example.com`;

        try {
            const testUser = new User({
                name: 'Test User',
                email: testEmail,
                password: 'test123'
            });

            await testUser.save();
            console.log('✅ Test user created successfully');

            // Clean up
            await User.deleteOne({ email: testEmail });
            console.log('✅ Test user cleaned up');

        } catch (createError) {
            console.error('❌ User creation failed:', createError.message);
        }

        // Test 3: Count total users
        const userCount = await User.countDocuments();
        console.log(`📊 Total users in database: ${userCount}`);

        await mongoose.disconnect();
        console.log('✅ Test completed');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.message.includes('ENOTFOUND')) {
            console.log('💡 DNS resolution failed - check your internet connection');
        } else if (error.message.includes('authentication failed')) {
            console.log('💡 Authentication failed - check username/password in connection string');
        } else if (error.message.includes('timeout')) {
            console.log('💡 Connection timeout - check if cluster is running and IP is whitelisted');
        }
        process.exit(1);
    }
}

testAuth();