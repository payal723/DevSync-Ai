// models/index.js - Initialize all models and associations
import sequelize from '../config/database.js';
import User from './User.js';
import KnowledgeCard from './KnowledgeCard.js';
import ChatHistory from './ChatHistory.js';
import Activity from './Activity.js';

// Define associations if needed
// User.hasMany(KnowledgeCard, { foreignKey: 'user_id' });
// KnowledgeCard.belongsTo(User, { foreignKey: 'user_id' });

const models = {
    User,
    KnowledgeCard,
    ChatHistory,
    Activity
};

// Initialize database
async function initializeDatabase() {
    try {
        console.log('🔄 Initializing MySQL database...');

        // Test connection
        await sequelize.authenticate();
        console.log('✅ Database connection established');

        // Sync all models
        await sequelize.sync({ alter: true });
        console.log('✅ Database tables synchronized');

        return true;
    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        return false;
    }
}

export { sequelize, models, initializeDatabase };
export default models;