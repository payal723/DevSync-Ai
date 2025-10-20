#!/usr/bin/env node

// start-dev.js - Development startup script with connection verification
import { execSync, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Starting DevSync AI Development Environment\n');

// Colors for console output
const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

// Check if we're in the right directory
if (!fs.existsSync('package.json') || !fs.existsSync('backend') || !fs.existsSync('frontend')) {
    log('❌ Please run this script from the DevSync-AI root directory', 'red');
    process.exit(1);
}

// Check if dependencies are installed
function checkDependencies() {
    log('📦 Checking dependencies...', 'blue');

    if (!fs.existsSync('backend/node_modules')) {
        log('Installing backend dependencies...', 'yellow');
        execSync('npm install', { cwd: 'backend', stdio: 'inherit' });
    }

    if (!fs.existsSync('frontend/node_modules')) {
        log('Installing frontend dependencies...', 'yellow');
        execSync('npm install', { cwd: 'frontend', stdio: 'inherit' });
    }

    log('✅ Dependencies ready', 'green');
}

// Check MongoDB connection
async function checkMongoDB() {
    log('🗄️  Checking MongoDB connection...', 'blue');

    try {
        execSync('npm run test-db', { cwd: 'backend', stdio: 'pipe' });
        log('✅ MongoDB connected', 'green');
        return true;
    } catch (error) {
        log('❌ MongoDB connection failed', 'red');
        log('💡 Please ensure MongoDB is running or update MONGODB_URL in backend/.env', 'yellow');
        log('   Options:', 'yellow');
        log('   1. Install local MongoDB', 'yellow');
        log('   2. Use MongoDB Atlas (cloud)', 'yellow');
        log('   3. Use Docker: docker-compose -f docker-compose.dev.yml up -d', 'yellow');
        return false;
    }
}

// Check if demo data exists
async function checkDemoData() {
    log('👤 Checking demo data...', 'blue');

    try {
        // Try to create demo user (will fail if exists, which is fine)
        execSync('npm run create-demo-user', { cwd: 'backend', stdio: 'pipe' });
        log('✅ Demo user created', 'green');
    } catch (error) {
        log('ℹ️  Demo user already exists', 'cyan');
    }

    try {
        // Try to seed data (will fail if exists, which is fine)
        execSync('npm run seed-data', { cwd: 'backend', stdio: 'pipe' });
        log('✅ Demo data seeded', 'green');
    } catch (error) {
        log('ℹ️  Demo data already exists', 'cyan');
    }
}

// Start backend
function startBackend() {
    log('🔧 Starting backend server...', 'blue');

    const backend = spawn('npm', ['run', 'dev'], {
        cwd: 'backend',
        stdio: 'pipe'
    });

    backend.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('Server running')) {
            log('✅ Backend server started on http://localhost:8000', 'green');
        }
        process.stdout.write(`${colors.cyan}[Backend]${colors.reset} ${output}`);
    });

    backend.stderr.on('data', (data) => {
        process.stderr.write(`${colors.red}[Backend Error]${colors.reset} ${data}`);
    });

    return backend;
}

// Start frontend
function startFrontend() {
    log('⚛️  Starting frontend server...', 'blue');

    const frontend = spawn('npm', ['run', 'dev'], {
        cwd: 'frontend',
        stdio: 'pipe'
    });

    frontend.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('Local:')) {
            log('✅ Frontend server started on http://localhost:5173', 'green');
            log('\n🎉 DevSync AI is ready!', 'magenta');
            log('📱 Frontend: http://localhost:5173', 'cyan');
            log('🔧 Backend: http://localhost:8000', 'cyan');
            log('👤 Demo login: demo@devsync.ai / demo123', 'yellow');
        }
        process.stdout.write(`${colors.magenta}[Frontend]${colors.reset} ${output}`);
    });

    frontend.stderr.on('data', (data) => {
        process.stderr.write(`${colors.red}[Frontend Error]${colors.reset} ${data}`);
    });

    return frontend;
}

// Main startup sequence
async function main() {
    try {
        checkDependencies();

        const mongoConnected = await checkMongoDB();
        if (!mongoConnected) {
            log('\n❌ Cannot start without MongoDB. Please fix the connection and try again.', 'red');
            process.exit(1);
        }

        await checkDemoData();

        log('\n🚀 Starting servers...', 'magenta');

        const backend = startBackend();

        // Wait a bit for backend to start
        setTimeout(() => {
            const frontend = startFrontend();

            // Handle process termination
            process.on('SIGINT', () => {
                log('\n🛑 Shutting down servers...', 'yellow');
                backend.kill();
                frontend.kill();
                process.exit(0);
            });
        }, 3000);

    } catch (error) {
        log(`❌ Startup failed: ${error.message}`, 'red');
        process.exit(1);
    }
}

main();