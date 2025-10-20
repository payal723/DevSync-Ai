#!/usr/bin/env node

// setup.js - DevSync AI Setup Script
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Setting up DevSync AI...\n');

// Check if .env exists in backend
const envPath = path.join('backend', '.env');
if (!fs.existsSync(envPath)) {
    console.log('📝 Creating backend .env file...');
    const envExample = fs.readFileSync(path.join('backend', '.env.example'), 'utf8');
    fs.writeFileSync(envPath, envExample);
    console.log('✅ Created backend/.env from .env.example');
    console.log('⚠️  Please update the MongoDB URL and API keys in backend/.env\n');
} else {
    console.log('✅ Backend .env file already exists\n');
}

// Install backend dependencies
console.log('📦 Installing backend dependencies...');
try {
    execSync('npm install', { cwd: 'backend', stdio: 'inherit' });
    console.log('✅ Backend dependencies installed\n');
} catch (error) {
    console.error('❌ Failed to install backend dependencies');
    process.exit(1);
}

// Install frontend dependencies
console.log('📦 Installing frontend dependencies...');
try {
    execSync('npm install', { cwd: 'frontend', stdio: 'inherit' });
    console.log('✅ Frontend dependencies installed\n');
} catch (error) {
    console.error('❌ Failed to install frontend dependencies');
    process.exit(1);
}

console.log('🎉 Setup complete!\n');
console.log('Next steps:');
console.log('1. Update backend/.env with your MongoDB URL and API keys');
console.log('2. Run: npm run create-demo-user (in backend folder)');
console.log('3. Run: npm run seed-data (in backend folder)');
console.log('4. Start backend: npm run dev (in backend folder)');
console.log('5. Start frontend: npm run dev (in frontend folder)');
console.log('\nThe application will be available at:');
console.log('- Frontend: http://localhost:5173');
console.log('- Backend: http://localhost:8000');