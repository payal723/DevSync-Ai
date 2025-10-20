#!/usr/bin/env node

// verify-setup.js - Comprehensive setup verification
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

console.log('🔍 DevSync AI Setup Verification\n');

const checks = [];

function addCheck(name, status, message, fix = null) {
    checks.push({ name, status, message, fix });
    const icon = status === 'pass' ? '✅' : status === 'warn' ? '⚠️' : '❌';
    console.log(`${icon} ${name}: ${message}`);
    if (fix && status !== 'pass') {
        console.log(`   💡 Fix: ${fix}`);
    }
}

// Check 1: Project structure
function checkProjectStructure() {
    const requiredFiles = [
        'package.json',
        'backend/package.json',
        'frontend/package.json',
        'backend/server.js',
        'frontend/src/App.jsx'
    ];

    const missing = requiredFiles.filter(file => !fs.existsSync(file));

    if (missing.length === 0) {
        addCheck('Project Structure', 'pass', 'All required files present');
    } else {
        addCheck('Project Structure', 'fail', `Missing files: ${missing.join(', ')}`, 'Ensure you have the complete project structure');
    }
}

// Check 2: Dependencies
function checkDependencies() {
    const backendDeps = fs.existsSync('backend/node_modules');
    const frontendDeps = fs.existsSync('frontend/node_modules');

    if (backendDeps && frontendDeps) {
        addCheck('Dependencies', 'pass', 'All dependencies installed');
    } else {
        const missing = [];
        if (!backendDeps) missing.push('backend');
        if (!frontendDeps) missing.push('frontend');
        addCheck('Dependencies', 'fail', `Missing dependencies: ${missing.join(', ')}`, 'Run: npm run setup');
    }
}

// Check 3: Environment configuration
function checkEnvironment() {
    const envPath = 'backend/.env';

    if (!fs.existsSync(envPath)) {
        addCheck('Environment', 'fail', '.env file missing', 'Copy backend/.env.example to backend/.env');
        return;
    }

    const envContent = fs.readFileSync(envPath, 'utf8');
    const requiredVars = ['MONGODB_URL', 'JWT_SECRET'];
    const missingVars = requiredVars.filter(varName => !envContent.includes(`${varName}=`));

    if (missingVars.length === 0) {
        // Check for default values
        const hasDefaults = envContent.includes('your-') || envContent.includes('change-');
        if (hasDefaults) {
            addCheck('Environment', 'warn', 'Using default values', 'Update MONGODB_URL and other keys in backend/.env');
        } else {
            addCheck('Environment', 'pass', 'Environment variables configured');
        }
    } else {
        addCheck('Environment', 'fail', `Missing variables: ${missingVars.join(', ')}`, 'Add required environment variables to backend/.env');
    }
}

// Check 4: MongoDB connection
function checkMongoDB() {
    try {
        execSync('npm run test-db', { cwd: 'backend', stdio: 'pipe' });
        addCheck('MongoDB', 'pass', 'Database connection successful');
    } catch (error) {
        addCheck('MongoDB', 'fail', 'Cannot connect to database', 'Install MongoDB locally or use MongoDB Atlas');
    }
}

// Check 5: Backend server
function checkBackend() {
    try {
        const response = execSync('curl -f http://localhost:8000/health 2>/dev/null || echo "FAILED"', { encoding: 'utf8' });
        if (response.includes('FAILED')) {
            addCheck('Backend Server', 'fail', 'Backend not running', 'Start with: cd backend && npm run dev');
        } else {
            addCheck('Backend Server', 'pass', 'Backend server responding');
        }
    } catch (error) {
        addCheck('Backend Server', 'fail', 'Backend not accessible', 'Start with: cd backend && npm run dev');
    }
}

// Check 6: Frontend server
function checkFrontend() {
    try {
        const response = execSync('curl -f http://localhost:5173 2>/dev/null || echo "FAILED"', { encoding: 'utf8' });
        if (response.includes('FAILED')) {
            addCheck('Frontend Server', 'fail', 'Frontend not running', 'Start with: cd frontend && npm run dev');
        } else {
            addCheck('Frontend Server', 'pass', 'Frontend server responding');
        }
    } catch (error) {
        addCheck('Frontend Server', 'fail', 'Frontend not accessible', 'Start with: cd frontend && npm run dev');
    }
}

// Check 7: Demo data
function checkDemoData() {
    try {
        // This will fail if demo user doesn't exist, which means we need to create it
        execSync('npm run create-demo-user', { cwd: 'backend', stdio: 'pipe' });
        addCheck('Demo Data', 'warn', 'Demo user created', 'Demo data is now ready');
    } catch (error) {
        if (error.message.includes('already')) {
            addCheck('Demo Data', 'pass', 'Demo user exists');
        } else {
            addCheck('Demo Data', 'fail', 'Cannot create demo user', 'Ensure MongoDB is connected');
        }
    }
}

// Run all checks
function runAllChecks() {
    console.log('Running comprehensive setup verification...\n');

    checkProjectStructure();
    checkDependencies();
    checkEnvironment();
    checkMongoDB();
    checkBackend();
    checkFrontend();
    checkDemoData();

    console.log('\n📊 Summary:');
    const passed = checks.filter(c => c.status === 'pass').length;
    const warned = checks.filter(c => c.status === 'warn').length;
    const failed = checks.filter(c => c.status === 'fail').length;

    console.log(`✅ Passed: ${passed}`);
    console.log(`⚠️  Warnings: ${warned}`);
    console.log(`❌ Failed: ${failed}`);

    if (failed === 0 && warned === 0) {
        console.log('\n🎉 Perfect! Your DevSync AI setup is complete and ready to use!');
        console.log('🚀 Access your application at: http://localhost:5173');
        console.log('👤 Demo login: demo@devsync.ai / demo123');
    } else if (failed === 0) {
        console.log('\n✨ Good! Your setup is working with minor warnings.');
        console.log('🚀 You can start using DevSync AI at: http://localhost:5173');
    } else {
        console.log('\n🔧 Please fix the failed checks above before using DevSync AI.');
        console.log('\n📚 Quick start guide:');
        console.log('1. Run: npm run setup');
        console.log('2. Configure backend/.env with MongoDB URL');
        console.log('3. Start: npm run dev');
    }
}

runAllChecks();