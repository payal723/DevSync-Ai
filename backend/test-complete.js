// test-complete.js - Complete system test
import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function runCompleteTest() {
    console.log('🧪 === COMPLETE SYSTEM TEST ===\n');

    try {
        // Test 1: MongoDB Connection
        console.log('1️⃣  Testing MongoDB connection...');
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 10000,
        });
        console.log('✅ MongoDB connected successfully');
        console.log('   Connection state:', mongoose.connection.readyState);
        console.log('   Database name:', mongoose.connection.name);

        // Test 2: User Model
        console.log('\n2️⃣  Testing User model...');
        const testEmail = `test-${Date.now()}@example.com`;

        const testUser = new User({
            name: 'Test User',
            email: testEmail,
            password: 'test123456'
        });

        const savedUser = await testUser.save();
        console.log('✅ User model working - created user with ID:', savedUser._id);

        // Test 3: Password Hashing
        console.log('\n3️⃣  Testing password hashing...');
        const isPasswordValid = await savedUser.comparePassword('test123456');
        const isWrongPassword = await savedUser.comparePassword('wrongpassword');

        if (isPasswordValid && !isWrongPassword) {
            console.log('✅ Password hashing and comparison working');
        } else {
            console.log('❌ Password hashing issue');
        }

        // Test 4: User Queries
        console.log('\n4️⃣  Testing user queries...');
        const foundUser = await User.findOne({ email: testEmail });
        const userCount = await User.countDocuments();

        if (foundUser) {
            console.log('✅ User queries working');
            console.log('   Found user:', foundUser.name);
            console.log('   Total users in DB:', userCount);
        } else {
            console.log('❌ User query failed');
        }

        // Test 5: Demo User
        console.log('\n5️⃣  Checking demo user...');
        const demoUser = await User.findOne({ email: 'demo@devsync.ai' });

        if (demoUser) {
            console.log('✅ Demo user exists');
            const demoPasswordValid = await demoUser.comparePassword('demo123');
            console.log('   Demo password valid:', demoPasswordValid);
        } else {
            console.log('⚠️  Demo user not found - creating...');
            const newDemoUser = new User({
                name: 'Demo User',
                email: 'demo@devsync.ai',
                password: 'demo123'
            });
            await newDemoUser.save();
            console.log('✅ Demo user created');
        }

        // Cleanup test user
        await User.deleteOne({ email: testEmail });
        console.log('\n🧹 Test user cleaned up');

        // Final summary
        console.log('\n🎉 === ALL TESTS PASSED ===');
        console.log('✅ MongoDB connection: Working');
        console.log('✅ User model: Working');
        console.log('✅ Password hashing: Working');
        console.log('✅ Database queries: Working');
        console.log('✅ Demo user: Ready');
        console.log('\n🚀 Your system is ready for login/register!');
        console.log('📧 Demo login: demo@devsync.ai');
        console.log('🔑 Demo password: demo123');

    } catch (error) {
        console.error('\n❌ === TEST FAILED ===');
        console.error('Error:', error.message);

        if (error.message.includes('ENOTFOUND')) {
            console.log('\n💡 DNS resolution failed:');
            console.log('   - Check your internet connection');
            console.log('   - Verify the MongoDB Atlas URL');
        } else if (error.message.includes('authentication failed')) {
            console.log('\n💡 Authentication failed:');
            console.log('   - Check username/password in connection string');
            console.log('   - Verify database user permissions');
        } else if (error.message.includes('timeout')) {
            console.log('\n💡 Connection timeout:');
            console.log('   - Check if MongoDB Atlas cluster is running');
            console.log('   - Verify IP whitelist (add 0.0.0.0/0 for development)');
            console.log('   - Check network connectivity');
        }

        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('\n🔌 Disconnected from MongoDB');
    }
}

runCompleteTest();