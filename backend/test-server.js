// test-server.js - Test the server setup
import { initializeDatabase } from './models/index.js';
import User from './models/User.js';
import KnowledgeCard from './models/KnowledgeCard.js';
import Activity from './models/Activity.js';

async function testServer() {
    console.log('🧪 Testing server setup...');

    try {
        // Test database initialization
        console.log('1. Testing database initialization...');
        const dbInitialized = await initializeDatabase();

        if (!dbInitialized) {
            throw new Error('Database initialization failed');
        }
        console.log('✅ Database initialized');

        // Test models
        console.log('2. Testing models...');
        const userCount = await User.count();
        const cardCount = await KnowledgeCard.count();
        const activityCount = await Activity.count();

        console.log(`✅ Models working - Users: ${userCount}, Cards: ${cardCount}, Activities: ${activityCount}`);

        // Test creating a demo user if none exist
        if (userCount === 0) {
            console.log('3. Creating demo user...');
            const demoUser = await User.create({
                name: 'Demo User',
                email: 'demo@devsync.ai',
                password: 'demo123'
            });
            console.log('✅ Demo user created:', demoUser.id);
        }

        console.log('🎉 All tests passed! Server is ready to start.');
        return true;

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

testServer().then(success => {
    process.exit(success ? 0 : 1);
});