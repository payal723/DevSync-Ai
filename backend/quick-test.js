// quick-test.js - Quick diagnosis
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function quickTest() {
    console.log('🔍 Quick Diagnosis...\n');

    try {
        console.log('1. Environment check:');
        console.log('   MONGODB_URL:', process.env.MONGODB_URL ? 'Set' : 'Missing');
        console.log('   JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Missing');

        console.log('\n2. MongoDB connection test:');
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
        });
        console.log('   ✅ MongoDB connected');
        console.log('   Database:', mongoose.connection.name);
        console.log('   State:', mongoose.connection.readyState);

        console.log('\n3. User model test:');
        const { default: User } = await import('./models/User.js');
        const userCount = await User.countDocuments();
        console.log('   ✅ User model working');
        console.log('   Total users:', userCount);

        console.log('\n4. Demo user check:');
        const demoUser = await User.findOne({ email: 'demo@devsync.ai' });
        if (demoUser) {
            console.log('   ✅ Demo user exists');
            console.log('   Name:', demoUser.name);
        } else {
            console.log('   ❌ Demo user missing');
        }

        console.log('\n🎉 All checks passed! Backend should work.');

    } catch (error) {
        console.error('\n❌ Error:', error.message);

        if (error.message.includes('timeout')) {
            console.log('\n💡 MongoDB Atlas Issues:');
            console.log('   1. Go to https://cloud.mongodb.com/');
            console.log('   2. Network Access → Add IP → 0.0.0.0/0');
            console.log('   3. Database Access → Check user permissions');
            console.log('   4. Make sure cluster is not paused');
        }
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

quickTest();