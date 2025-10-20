// start-dynamic.js - Start server with dynamic data only
import { initializeDatabase } from './models/index.js';
import KnowledgeCard from './models/KnowledgeCard.js';
import Activity from './models/Activity.js';
import User from './models/User.js';

async function startDynamicMode() {
    console.log('🚀 Starting DevSync AI in Dynamic Mode...');

    try {
        // Initialize database
        const dbInitialized = await initializeDatabase();
        if (!dbInitialized) {
            throw new Error('Database initialization failed');
        }

        // Clear any existing static/demo data
        console.log('🧹 Clearing static data...');
        await KnowledgeCard.destroy({ where: {} });
        await Activity.destroy({ where: {} });
        await User.destroy({ where: { email: 'demo@devsync.ai' } });

        console.log('✅ Database ready for dynamic data only');
        console.log('📊 Current state:');

        const userCount = await User.count();
        const cardCount = await KnowledgeCard.count();
        const activityCount = await Activity.count();

        console.log(`   - Users: ${userCount}`);
        console.log(`   - Knowledge Cards: ${cardCount}`);
        console.log(`   - Activities: ${activityCount}`);

        console.log('\n💡 To populate with real data:');
        console.log('   1. Register a new account');
        console.log('   2. Upload project files (JSON, CSV, TXT, MD)');
        console.log('   3. Use AI chat to generate insights');
        console.log('   4. All data will be dynamically created\n');

        // Start the server
        console.log('🌟 Starting server...');
        const { default: app } = await import('./server-simple.js');

    } catch (error) {
        console.error('❌ Failed to start in dynamic mode:', error.message);
        process.exit(1);
    }
}

startDynamicMode();