#!/usr/bin/env node

// quick-start.js - Simple startup script
import { spawn } from 'child_process';
import { execSync } from 'child_process';

console.log('🚀 DevSync AI Quick Start\n');

// Test MongoDB connection first
console.log('🔄 Testing MongoDB connection...');
try {
    execSync('npm run test-db', { cwd: 'backend', stdio: 'pipe' });
    console.log('✅ MongoDB connection successful');
} catch (error) {
    console.log('❌ MongoDB connection failed');
    console.log('💡 Please check your MongoDB Atlas setup:');
    console.log('   1. Cluster is running');
    console.log('   2. IP address whitelisted (0.0.0.0/0 for development)');
    console.log('   3. Database user has read/write permissions');
    console.log('   4. Connection string is correct in backend/.env');
    process.exit(1);
}

// Create demo user and seed data
console.log('👤 Setting up demo data...');
try {
    execSync('npm run create-demo-user', { cwd: 'backend', stdio: 'pipe' });
    console.log('✅ Demo user ready');
} catch (error) {
    console.log('ℹ️  Demo user already exists');
}

try {
    execSync('npm run seed-data', { cwd: 'backend', stdio: 'pipe' });
    console.log('✅ Demo data ready');
} catch (error) {
    console.log('ℹ️  Demo data already exists');
}

// Start backend
console.log('🔧 Starting backend server...');
const backend = spawn('npm', ['run', 'dev'], {
    cwd: 'backend',
    stdio: 'inherit'
});

// Wait for backend to start, then start frontend
setTimeout(() => {
    console.log('⚛️  Starting frontend server...');
    const frontend = spawn('npm', ['run', 'dev'], {
        cwd: 'frontend',
        stdio: 'inherit'
    });

    // Handle shutdown
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down...');
        backend.kill();
        frontend.kill();
        process.exit(0);
    });
}, 5000);

console.log('\n🎉 Starting DevSync AI...');
console.log('📱 Frontend will be available at: http://localhost:5173');
console.log('🔧 Backend will be available at: http://localhost:8000');
console.log('👤 Demo login: demo@devsync.ai / demo123');
console.log('\nPress Ctrl+C to stop both servers');