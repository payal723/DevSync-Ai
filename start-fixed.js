#!/usr/bin/env node

// start-fixed.js - Fixed startup script
import { execSync, spawn } from 'child_process';
import fs from 'fs';

console.log('🚀 DevSync AI - Fixed Startup\n');

// Check if we're in the right directory
if (!fs.existsSync('backend') || !fs.existsSync('frontend')) {
    console.error('❌ Please run this from the DevSync-AI root directory');
    process.exit(1);
}

try {
    // Step 1: Test the complete system
    console.log('🧪 Running complete system test...');
    execSync('npm run test-complete', { cwd: 'backend', stdio: 'inherit' });
    console.log('✅ System test passed!\n');

    // Step 2: Start backend
    console.log('🔧 Starting backend server...');
    const backend = spawn('npm', ['run', 'dev'], {
        cwd: 'backend',
        stdio: 'inherit'
    });

    // Step 3: Wait and start frontend
    setTimeout(() => {
        console.log('⚛️  Starting frontend server...');
        const frontend = spawn('npm', ['run', 'dev'], {
            cwd: 'frontend',
            stdio: 'inherit'
        });

        // Handle shutdown
        process.on('SIGINT', () => {
            console.log('\n🛑 Shutting down servers...');
            backend.kill();
            frontend.kill();
            process.exit(0);
        });
    }, 5000);

    console.log('\n🎉 DevSync AI is starting...');
    console.log('📱 Frontend: http://localhost:5173');
    console.log('🔧 Backend: http://localhost:8000');
    console.log('👤 Demo login: demo@devsync.ai / demo123');
    console.log('\nPress Ctrl+C to stop');

} catch (error) {
    console.error('❌ Startup failed:', error.message);
    console.log('\n💡 Try these fixes:');
    console.log('1. Check MongoDB Atlas connection');
    console.log('2. Verify IP whitelist (0.0.0.0/0)');
    console.log('3. Check database user permissions');
    console.log('4. Try local MongoDB: docker-compose -f docker-compose.simple.yml up -d');
    process.exit(1);
}