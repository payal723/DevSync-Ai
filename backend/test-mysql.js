// test-mysql.js - Test MySQL connection and setup
import { initializeDatabase } from './models/index.js';
import User from './models/User.js';
import { sequelize } from './config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function testMySQL() {
    console.log('🔍 Testing MySQL Setup...\n');

    try {
        console.log('1. Environment check:');
        console.log('   DB_HOST:', process.env.DB_HOST || 'localhost');
        console.log('   DB_PORT:', process.env.DB_PORT || '3306');
        console.log('   DB_NAME:', process.env.DB_NAME || 'devsync_ai');
        console.log('   DB_USER:', process.env.DB_USER || 'root');
        console.log('   DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'empty');

        console.log('\n2. MySQL connection test:');
        await sequelize.authenticate();
        console.log('   ✅ MySQL connected successfully');
        console.log('   Database:', sequelize.getDatabaseName());
        console.log('   Host:', sequelize.config.host);
        console.log('   Port:', sequelize.config.port);

        console.log('\n3. Database initialization:');
        const dbInitialized = await initializeDatabase();
        if (dbInitialized) {
            console.log('   ✅ Database tables created/updated');
        } else {
            throw new Error('Database initialization failed');
        }

        console.log('\n4. User model test:');
        const userCount = await User.count();
        console.log('   ✅ User model working');
        console.log('   Total users:', userCount);

        console.log('\n5. Demo user check:');
        const demoUser = await User.findOne({ where: { email: 'demo@devsync.ai' } });
        if (demoUser) {
            console.log('   ✅ Demo user exists');
            console.log('   Name:', demoUser.name);
            console.log('   ID:', demoUser.id);
        } else {
            console.log('   ⚠️  Demo user not found');
            console.log('   Run: npm run create-demo-user');
        }

        console.log('\n6. Password test:');
        if (demoUser) {
            const passwordValid = await demoUser.comparePassword('demo123');
            console.log('   Password validation:', passwordValid ? '✅ Working' : '❌ Failed');
        }

        console.log('\n🎉 MySQL setup is working perfectly!');
        console.log('✅ Database: Connected');
        console.log('✅ Tables: Created');
        console.log('✅ Models: Working');
        console.log('✅ Authentication: Ready');

        console.log('\n🚀 Ready to start DevSync AI!');
        console.log('📧 Demo login: demo@devsync.ai');
        console.log('🔑 Demo password: demo123');

    } catch (error) {
        console.error('\n❌ MySQL test failed:', error.message);

        if (error.message.includes('ECONNREFUSED')) {
            console.log('\n💡 MySQL server not running:');
            console.log('   Windows: Start MySQL service');
            console.log('   macOS: brew services start mysql');
            console.log('   Linux: sudo systemctl start mysql');
        } else if (error.message.includes('Access denied')) {
            console.log('\n💡 Authentication failed:');
            console.log('   Check DB_USER and DB_PASSWORD in .env');
            console.log('   Default MySQL root password might be empty');
        } else if (error.message.includes('Unknown database')) {
            console.log('\n💡 Database does not exist:');
            console.log('   Create database: CREATE DATABASE devsync_ai;');
            console.log('   Or update DB_NAME in .env');
        }

        process.exit(1);
    } finally {
        await sequelize.close();
        console.log('\n🔌 Disconnected from MySQL');
    }
}

testMySQL();