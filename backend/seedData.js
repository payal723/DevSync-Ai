// seedData.js - Clear all static data (Dynamic data only)
import { initializeDatabase } from './models/index.js';
import KnowledgeCard from './models/KnowledgeCard.js';
import Activity from './models/Activity.js';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function clearStaticData() {
    try {
        console.log('🧹 Clearing all static/demo data...');

        const dbInitialized = await initializeDatabase();
        if (!dbInitialized) {
            throw new Error('Database initialization failed');
        }

        // Clear all existing static data
        await KnowledgeCard.destroy({ where: {} });
        await Activity.destroy({ where: {} });

        // Keep only real users (not demo users)
        await User.destroy({
            where: {
                email: 'demo@devsync.ai'
            }
        });

        console.log('✅ All static data cleared!');
        console.log('📊 Application now shows only dynamic, user-generated content');
        console.log('💡 Users need to:');
        console.log('   1. Register/Login with real accounts');
        console.log('   2. Upload files to generate knowledge cards');
        console.log('   3. Use AI chat to create activities');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error clearing data:', error.message);
        process.exit(1);
    }
}

clearStaticData();