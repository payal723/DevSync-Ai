// test-db.js - Test MongoDB Connection
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
    try {
        console.log('🔄 Testing MongoDB connection...');
        console.log('Connection string:', process.env.MONGODB_URL?.replace(/\/\/.*@/, '//***:***@'));

        await mongoose.connect(process.env.MONGODB_URL, {
            serverSelectionTimeoutMS: 5000, // 5 second timeout
        });

        console.log('✅ MongoDB connected successfully!');

        // Test a simple operation
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📊 Available collections:', collections.map(c => c.name));

        await mongoose.disconnect();
        console.log('✅ Connection test completed');
        process.exit(0);

    } catch (error) {
        console.error('❌ MongoDB connection failed:');
        console.error('Error:', error.message);

        if (error.message.includes('ECONNREFUSED')) {
            console.log('\n💡 Suggestions:');
            console.log('1. Make sure MongoDB is running locally, OR');
            console.log('2. Use MongoDB Atlas (cloud) - update MONGODB_URL in .env');
            console.log('3. Check if the connection string is correct');
        }

        if (error.message.includes('authentication failed')) {
            console.log('\n💡 Authentication issue:');
            console.log('1. Check username/password in connection string');
            console.log('2. Make sure database user has proper permissions');
        }

        process.exit(1);
    }
}

testConnection();