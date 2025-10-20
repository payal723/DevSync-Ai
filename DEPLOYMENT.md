# DevSync AI - Deployment Guide

## 🚀 Quick Deployment

### Prerequisites
- Node.js 18+ installed
- Git installed
- Terminal/Command Prompt access

### 1. Clone the Repository
```bash
git clone git@github.com:payal723/DevSync-Ai.git
cd DevSync-Ai
git checkout UtkarshK
```

### 2. Install Dependencies
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment
```bash
# Copy and edit the environment file
cd ../backend
cp .env.example .env
```

Edit the `.env` file with your settings:
```env
# Database - SQLite (no installation required)
DB_DIALECT=sqlite
DB_STORAGE=./database.sqlite

# Server
PORT=8000
NODE_ENV=development

# JWT Secret (change this!)
JWT_SECRET=your-super-secret-jwt-key-here

# AI Services (optional)
OPENAI_API_KEY=your-openai-api-key-here
```

### 4. Start the Application
```bash
# Terminal 1: Start Backend
cd backend
npm run start-dynamic

# Terminal 2: Start Frontend
cd frontend
npm run dev
```

### 5. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Health Check**: http://localhost:8000/health

## 🎯 Dynamic Data Mode

The application starts with **no static data**:
1. Register a new account
2. Upload files to create knowledge cards
3. Use AI chat to generate insights
4. Watch your data grow organically

## 📁 Supported File Types
- **JSON**: Commit histories, API responses
- **CSV**: Slack exports, user data
- **TXT**: Meeting notes, logs
- **MD**: Documentation, README files

## 🔧 Production Deployment

### Environment Variables
```env
NODE_ENV=production
PORT=8000
JWT_SECRET=your-production-secret
DB_STORAGE=./production.sqlite
```

### PM2 Process Manager
```bash
# Install PM2
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start npm --name "devsync-backend" -- run start

# Start frontend build
cd ../frontend
npm run build
pm2 serve dist 3000 --name "devsync-frontend"
```

### Nginx Configuration (Optional)
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🛠️ Troubleshooting

### Common Issues
1. **Port already in use**: Change PORT in .env file
2. **Database errors**: Delete database.sqlite and restart
3. **Module not found**: Run `npm install` in both directories
4. **CORS errors**: Check frontend/backend URLs match

### Reset Application
```bash
# Clear all data and start fresh
cd backend
npm run clear-static-data
npm run start-dynamic
```

## 📊 Monitoring
- Check logs in `backend/logs/` directory
- Monitor database size: `ls -la backend/database.sqlite`
- Health endpoint: `curl http://localhost:8000/health`