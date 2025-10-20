// quick-setup.js - Quick database setup with fallback
import { initializeDatabase } from './models/index.js';
import User from './models/User.js';
import { sequelize } from './config/database.js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

async function quickSetup() {
    console.log('🚀 DevSync AI Quick Setup\n');

    try {
        // Try MySQL first
        console.log('1️⃣  Trying MySQL connection...');
        await sequelize.authenticate();
        console.log('✅ MySQL connected successfully!');

    } catch (mysqlError) {
        console.log('❌ MySQL connection failed:', mysqlError.message);
        console.log('\n🔄 Switching to SQLite (no installation required)...');

        // Update .env to use SQLite
        let envContent = fs.readFileSync('.env', 'utf8');
        envContent = envContent.replace(/DB_DIALECT=mysql/, 'DB_DIALECT=sqlite');
        if (!envContent.includes('DB_STORAGE=')) {
            envContent += '\nDB_STORAGE=./database.sqlite';
        }
        fs.writeFileSync('.env', envContent);

        // Reload environment
        delete process.env.DB_DIALECT;
        dotenv.config();

        console.log('✅ Switched to SQLite');
    }

    try {
        console.log('\n2️⃣  Initializing database...');
        const dbInitialized = await initializeDatabase();

        if (!dbInitialized) {
            throw new Error('Database initialization failed');
        }
        console.log('✅ Database initialized');

        console.log('\n3️⃣  Creating demo user...');
        const existingUser = await User.findOne({ where: { email: 'demo@devsync.ai' } });

        if (existingUser) {
            console.log('ℹ️  Demo user already exists');
        } else {
            const demoUser = await User.create({
                name: 'Demo User',
                email: 'demo@devsync.ai',
                password: 'demo123'
            });
            console.log('✅ Demo user created');
            console.log('   ID:', demoUser.id);
        }

        console.log('\n🎉 Setup completed successfully!');
        console.log('✅ Database: Ready');
        console.log('✅ Demo user: Available');
        console.log('\n📧 Demo login: demo@devsync.ai');
        console.log('🔑 Demo password: demo123');
        console.log('\n🚀 You can now start the server with: npm run dev');

    } catch (error) {
        console.error('\n❌ Setup failed:', error.message);
        process.exit(1);
    } finally {
        await sequelize.close();
    }
}

quickSetup();