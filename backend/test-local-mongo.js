// test-local-mongo.js - Test local MongoDB connection
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function testLocalMongo() {
    console.log('🔍 Testing Local MongoDB Connection...\n');

    try {
        console.log('1. Connection details:');
        console.log('   URL:', process.env.MONGODB_URL);
        console.log('   Expected: mongodb://localhost:27017/devsync-ai');

        console.log('\n2. Attempting connection...');
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
        });

        console.log('✅ Connected to local MongoDB!');
        console.log('   Database name:', mongoose.connection.name);
        console.log('   Connection state:', mongoose.connection.readyState);
        console.log('   Host:', mongoose.connection.host);
        console.log('   Port:', mongoose.connection.port);

        console.log('\n3. Testing database operations...');

        // Test creating a collection
        const testCollection = mongoose.connection.db.collection('test');
        await testCollection.insertOne({ test: 'data', timestamp: new Date() });
        console.log('✅ Can write to database');

        // Test reading
        const testDoc = await testCollection.findOne({ test: 'data' });
        console.log('✅ Can read from database');

        // Cleanup
        await testCollection.deleteOne({ test: 'data' });
        console.log('✅ Can delete from database');

        console.log('\n🎉 Local MongoDB is working perfectly!');
        console.log('✅ Ready for DevSync AI');

    } catch (error) {
        console.error('\n❌ Connection failed:', error.message);

        if (error.message.includes('ECONNREFUSED')) {
            console.log('\n💡 MongoDB is not running. Please:');
            console.log('   Windows: Check if MongoDB service is running');
            console.log('   macOS: Run "brew services start mongodb-community"');
            console.log('   Linux: Run "sudo systemctl start mongod"');
        } else {
            console.log('\n💡 Other issue:', error.message);
        }

        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('\n🔌 Disconnected from MongoDB');
    }
}

testLocalMongo();