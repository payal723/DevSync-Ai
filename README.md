# DevSync AI - Intelligent Team Memory Assistant

DevSync AI is a comprehensive team knowledge management system that captures, processes, and makes searchable all your development team's decisions, discussions, and code changes using AI.

## 🌟 Features

- **AI-Powered Chat Assistant**: Ask questions about your project history and get intelligent responses
- **Dynamic Knowledge Base**: Automatically capture and organize commits, discussions, and documentation from your uploads
- **Smart Upload**: Process JSON, CSV, TXT, and MD files to extract knowledge cards
- **Real-time Activity Tracking**: Monitor all team interactions and AI-generated insights
- **Progressive Dashboard**: Visual insights that grow with your actual data
- **Secure Authentication**: JWT-based auth with real user accounts only

## 🎯 Dynamic Data Mode

**DevSync AI now operates in Dynamic Data Mode** - showing only real, user-generated content:
- ✅ No static demo data
- ✅ Empty states guide you to create content
- ✅ All metrics based on your actual usage
- ✅ Knowledge base grows with your uploads

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Models**: User, KnowledgeCard, ChatHistory, Activity
- **Services**: AI Service with OpenAI integration
- **Routes**: Authentication, Knowledge, Chat, Upload, Activity
- **Database**: MongoDB with Mongoose ODM

### Frontend (React + Vite)
- **Components**: Dashboard, Chat, Knowledge Base, Upload, Activity History
- **Styling**: Tailwind CSS with gradient themes
- **State Management**: React hooks and context
- **API Integration**: Centralized API service

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- OpenAI API key (optional, has fallback)

### Installation

1. **Clone and setup**:
```bash
git clone git@github.com:payal723/DevSync-Ai.git
cd DevSync-Ai
git checkout UtkarshK
```

2. **Configure environment**:
```bash
# Edit backend/.env with your settings
MONGODB_URL=mongodb://localhost:27017/devsync-ai
OPENAI_API_KEY=your-openai-api-key-here
JWT_SECRET=your-super-secret-jwt-key
```

3. **Initialize database**:
```bash
cd backend
npm run create-demo-user
npm run seed-data
```

4. **Start the application**:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

5. **Access the application**:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

## 🔐 Demo Credentials

- **Email**: demo@devsync.ai
- **Password**: demo123

## 📁 Project Structure

```
DevSync-AI/
├── backend/
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── uploads/          # File upload directory
│   ├── server.js         # Express server
│   ├── createDemoUser.js # Demo user script
│   └── seedData.js       # Sample data script
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API services
│   │   └── App.jsx       # Main app component
│   ├── public/           # Static assets
│   └── index.html        # HTML template
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token

### Knowledge Management
- `GET /api/knowledge/cards` - Get knowledge cards
- `POST /api/knowledge/cards` - Create knowledge card
- `GET /api/knowledge/stats` - Get knowledge statistics

### AI Chat
- `POST /api/chat/query` - Send chat query
- `GET /api/chat/history` - Get chat history

### File Upload
- `POST /api/upload/file` - Upload single file
- `POST /api/upload/files` - Upload multiple files

### Activity Tracking
- `GET /api/activity` - Get activities
- `GET /api/activity/stats` - Get activity statistics

## 🤖 AI Integration

The application integrates with OpenAI's GPT models for:
- **Content Summarization**: Automatically summarize commits, discussions, and documents
- **Intelligent Chat**: Answer questions about project history and decisions
- **Insight Generation**: Provide actionable insights from team data
- **Keyword Extraction**: Automatically tag content for better searchability

### Fallback Mode
If OpenAI API is not configured, the system gracefully falls back to:
- Basic text summarization
- Simple keyword extraction
- Helpful error messages
- Full functionality for non-AI features

## 📊 Sample Data

The application comes with comprehensive demo data including:
- 15 knowledge cards covering various development scenarios
- Sample activities showing different interaction types
- Realistic team member data and contributions
- Various content types (commits, discussions, documentation)

## 🛠️ Development

### Backend Scripts
```bash
npm run dev          # Start development server
npm run start        # Start production server
npm run create-demo-user  # Create demo user
npm run seed-data    # Load sample data
```

### Frontend Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- File upload restrictions
- CORS configuration
- Environment variable protection

## 🎨 UI/UX Features

- **Dark Theme**: Modern gradient-based dark theme
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Interactive Components**: Hover effects and smooth transitions
- **Loading States**: Proper loading indicators throughout
- **Error Handling**: User-friendly error messages
- **Accessibility**: WCAG compliant components

## 📈 Monitoring & Analytics

- Activity tracking for all user interactions
- Performance metrics and response times
- Knowledge base growth analytics
- User engagement statistics
- AI usage and effectiveness metrics

## 🚀 Deployment

### Environment Variables
```bash
# Production environment
NODE_ENV=production
MONGODB_URL=mongodb+srv://...
OPENAI_API_KEY=sk-...
JWT_SECRET=your-production-secret
PORT=8000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the demo data is loaded correctly
2. Verify environment variables are set
3. Ensure MongoDB is running
4. Check browser console for errors
5. Review server logs for API issues

## 🔮 Future Enhancements

- GitHub integration for automatic commit tracking
- Slack bot for real-time team interactions
- Advanced AI models for better insights
- Team collaboration features
- Advanced search and filtering
- Export and reporting capabilities
- Integration with popular development tools