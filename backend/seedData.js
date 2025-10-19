import mongoose from 'mongoose';
import KnowledgeCard from './models/KnowledgeCard.js';
import Activity from './models/Activity.js';
import dotenv from 'dotenv';

dotenv.config();

const demoCards = [
    {
        title: 'Authentication Module Refactor',
        type: 'commit',
        author: 'Sarah Chen',
        date: '2 days ago',
        summary: 'Migrated from JWT to OAuth2.0 for better security and third-party integration support.',
        tags: ['security', 'auth', 'breaking-change']
    },
    {
        title: 'Database Schema Update Discussion',
        type: 'slack',
        author: 'Mike Johnson',
        date: '1 week ago',
        summary: 'Team decided to denormalize user preferences table to improve query performance by 40%.',
        tags: ['database', 'performance', 'architecture']
    },
    // Add 20+ more demo cards...
];

async function seedData() {
    await mongoose.connect(process.env.MONGODB_URL);
    
    await KnowledgeCard.deleteMany({});
    await Activity.deleteMany({});
    
    await KnowledgeCard.insertMany(demoCards);
    console.log('✅ Demo data inserted!');
    
    process.exit(0);
}

seedData();