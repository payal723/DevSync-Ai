# DevSync AI - Complete Setup Guide

This guide will walk you through setting up DevSync AI from scratch to a fully functional application.

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **MongoDB** - Either local installation or MongoDB Atlas account
- **Git** - For cloning the repository
- **OpenAI API Key** (optional) - For enhanced AI features

## 🚀 Quick Start (5 minutes)

### 1. Clone and Setup
```bash
git clone <repository-url>
cd DevSync-AI
node setup.js
```

### 2. Configure Environment
Edit `backend/.env`:
```env
# Database (Required)
MONGODB_URL=mongodb://localhost:27017/devsync-ai
# OR for MongoDB Atlas:
# MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/devsync-ai

# Server
PORT=8000
NODE_ENV=development

# JWT Secret (Required)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# AI Services (Optional - has fallbacks)
OPENAI_API_KEY=your-openai-api-key-here

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads
```

### 3. Initialize Database
```bash
cd backend
npm run create-demo-user
npm run seed-data
```

### 4. Start the Application
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Demo Login**: demo@devsync.ai / demo123

## 🔧 Detailed Setup

### MongoDB Setup Options

#### Option A: Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/devsync-ai`

#### Option B: MongoDB Atlas (Cloud)
1. Create free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string from "Connect" → "Connect your application"
4. Replace `<username>`, `<password>`, and `<cluster-url>` in connection string

### OpenAI API Setup (Optional)
1. Create account at [OpenAI](https://platform.openai.com/)
2. Generate API key from API Keys section
3. Add to `backend/.env` as `OPENAI_API_KEY=sk-...`

**Note**: Without OpenAI API, the app uses intelligent fallbacks and remains fully functional.

## 📁 Project Structure

```
DevSync-AI/
├── backend/                 # Node.js + Express API
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── uploads/            # File upload directory
│   ├── server.js           # Main server file
│   ├── createDemoUser.js   # Demo user creation
│   └── seedData.js         # Sample data seeding
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   └── App.jsx         # Main app component
│   └── public/             # Static assets
├── sample-data/            # Sample files for testing
├── setup.js                # Automated setup script
└── README.md               # Documentation
```

## 🧪 Testing the Application

### 1. Upload Sample Data
Use the provided sample files in `sample-data/`:
- `commits.json` - Sample commit data
- `discussions.csv` - Team discussion data
- `architecture-decisions.md` - Documentation sample

### 2. Try the Chat Assistant
Ask questions like:
- "What database changes were made?"
- "Show me recent security updates"
- "Explain the authentication refactor"

### 3. Explore Features
- **Dashboard**: View project overview and metrics
- **Knowledge Base**: Browse all captured knowledge
- **Upload Data**: Process your own files
- **Activity History**: Track all interactions

## 🔍 Troubleshooting

### Common Issues

#### Backend won't start
```bash
# Check if MongoDB is running
mongosh # Should connect successfully

# Check if port 8000 is available
netstat -an | grep 8000

# Check environment variables
cat backend/.env
```

#### Frontend can't connect to backend
```bash
# Verify backend is running on port 8000
curl http://localhost:8000/health

# Check CORS settings in backend/server.js
# Ensure frontend is running on port 5173
```

#### Database connection issues
```bash
# Test MongoDB connection
mongosh "your-connection-string"

# Check network connectivity for Atlas
ping cluster0.xxxxx.mongodb.net
```

#### File upload fails
```bash
# Check uploads directory exists
ls -la backend/uploads/

# Verify file permissions
chmod 755 backend/uploads/

# Check file size limits in backend/.env
```

### Error Messages

| Error | Solution |
|-------|----------|
| "MongoDB Connection Error" | Check MONGODB_URL in .env |
| "Port 8000 already in use" | Change PORT in .env or kill process |
| "AI Service Unavailable" | Add OPENAI_API_KEY or ignore (has fallbacks) |
| "Upload failed" | Check file format (JSON, CSV, TXT, MD only) |

## 🚀 Production Deployment

### Environment Variables
```env
NODE_ENV=production
MONGODB_URL=mongodb+srv://...
OPENAI_API_KEY=sk-...
JWT_SECRET=very-secure-production-secret
PORT=8000
```

### Build Commands
```bash
# Build frontend
cd frontend
npm run build

# Start production server
cd backend
npm start
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 📊 Performance Optimization

### Database Indexing
The application automatically creates indexes for:
- Text search on knowledge cards
- Activity timestamps
- User lookups

### Caching
- Frontend caches API responses
- Backend implements query result caching
- Static assets are served with proper headers

### Monitoring
- Activity tracking for all user interactions
- Error logging and reporting
- Performance metrics collection

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- File upload restrictions
- CORS configuration
- Environment variable protection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

If you encounter issues:

1. Check this setup guide
2. Review the troubleshooting section
3. Check the GitHub issues
4. Create a new issue with:
   - Error messages
   - System information
   - Steps to reproduce

## 🎯 Next Steps

After setup:
1. Upload your own project data
2. Customize the AI prompts in `backend/services/aiService.js`
3. Add team members and configure permissions
4. Integrate with your existing tools (GitHub, Slack, etc.)
5. Set up automated data ingestion

Enjoy using DevSync AI! 🚀