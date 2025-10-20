#!/usr/bin/env node

// start-portable-mongo.js - Portable MongoDB setup
import { execSync, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('🗄️  Setting up Portable MongoDB...\n');

// Create data directory
const dataDir = path.join(__dirname, 'mongodb-data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('✅ Created data directory:', dataDir);
}

// Download and setup MongoDB (simplified approach)
console.log('💡 For portable MongoDB, you can:');
console.log('1. Download MongoDB Community Server');
console.log('2. Extract to a folder');
console.log('3. Run: ./bin/mongod --dbpath ./data');
console.log('\nOr use the system installation method above.');

// For now, let's assume MongoDB is installed and create a startup script
const startScript = `#!/bin/bash
# Start MongoDB with custom data directory
mongod --dbpath "${dataDir}" --port 27017 --bind_ip 127.0.0.1
`;

fs.writeFileSync('start-mongo.sh', startScript);
fs.chmodSync('start-mongo.sh', '755');

console.log('✅ Created start-mongo.sh script');
console.log('💡 Run ./start-mongo.sh to start MongoDB with local data directory');