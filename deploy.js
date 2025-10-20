#!/usr/bin/env node

// deploy.js - DevSync AI Deployment Script
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 DevSync AI Deployment Script\n');

const args = process.argv.slice(2);
const environment = args[0] || 'development';

console.log(`📦 Deploying for environment: ${environment}\n`);

// Check if we're in the right directory
if (!fs.existsSync('package.json') || !fs.existsSync('backend') || !fs.existsSync('frontend')) {
    console.error('❌ Please run this script from the DevSync-AI root directory');
    process.exit(1);
}

try {
    // Install dependencies
    console.log('📦 Installing dependencies...');
    execSync('npm install', { stdio: 'inherit' });
    execSync('npm install', { cwd: 'backend', stdio: 'inherit' });
    execSync('npm install', { cwd: 'frontend', stdio: 'inherit' });
    console.log('✅ Dependencies installed\n');

    // Build frontend
    console.log('🏗️  Building frontend...');
    execSync('npm run build', { cwd: 'frontend', stdio: 'inherit' });
    console.log('✅ Frontend built\n');

    // Check environment configuration
    const envPath = path.join('backend', '.env');
    if (!fs.existsSync(envPath)) {
        console.log('⚠️  No .env file found, creating from example...');
        const envExample = fs.readFileSync(path.join('backend', '.env.example'), 'utf8');
        fs.writeFileSync(envPath, envExample);
        console.log('✅ Created .env file from example\n');
    }

    // Production-specific tasks
    if (environment === 'production') {
        console.log('🔧 Production optimizations...');

        // Check for production environment variables
        const envContent = fs.readFileSync(envPath, 'utf8');
        const requiredVars = ['MONGODB_URL', 'JWT_SECRET'];
        const missingVars = requiredVars.filter(varName =>
            !envContent.includes(`${varName}=`) ||
            envContent.includes(`${varName}=your-`) ||
            envContent.includes(`${varName}=change-`)
        );

        if (missingVars.length > 0) {
            console.log('⚠️  Missing or default production environment variables:');
            missingVars.forEach(varName => console.log(`   - ${varName}`));
            console.log('   Please update backend/.env before deploying to production\n');
        }

        // Set NODE_ENV to production
        let envContent2 = fs.readFileSync(envPath, 'utf8');
        if (!envContent2.includes('NODE_ENV=production')) {
            envContent2 = envContent2.replace(/NODE_ENV=.*/, 'NODE_ENV=production');
            if (!envContent2.includes('NODE_ENV=')) {
                envContent2 += '\nNODE_ENV=production';
            }
            fs.writeFileSync(envPath, envContent2);
            console.log('✅ Set NODE_ENV to production\n');
        }
    }

    // Database setup
    console.log('🗄️  Setting up database...');
    try {
        execSync('npm run create-demo-user', { cwd: 'backend', stdio: 'inherit' });
        console.log('✅ Demo user created');
    } catch (error) {
        console.log('ℹ️  Demo user might already exist');
    }

    try {
        execSync('npm run seed-data', { cwd: 'backend', stdio: 'inherit' });
        console.log('✅ Sample data seeded');
    } catch (error) {
        console.log('ℹ️  Sample data might already exist');
    }

    console.log('\n🎉 Deployment completed successfully!\n');

    // Display next steps
    console.log('📋 Next steps:');
    if (environment === 'production') {
        console.log('1. Review and update backend/.env with production values');
        console.log('2. Start the production server: cd backend && npm start');
        console.log('3. Set up reverse proxy (nginx) for the frontend build');
        console.log('4. Configure SSL certificates');
        console.log('5. Set up monitoring and logging');
    } else {
        console.log('1. Start backend: cd backend && npm run dev');
        console.log('2. Start frontend: cd frontend && npm run dev');
        console.log('3. Access application at http://localhost:5173');
        console.log('4. Login with demo@devsync.ai / demo123');
    }

    console.log('\n🔗 Useful URLs:');
    console.log('- Frontend: http://localhost:5173');
    console.log('- Backend API: http://localhost:8000');
    console.log('- API Health: http://localhost:8000/health');
    console.log('- Documentation: README.md');

} catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    process.exit(1);
}