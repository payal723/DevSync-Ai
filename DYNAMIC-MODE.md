# DevSync AI - Dynamic Data Mode

## Overview
DevSync AI now operates in **Dynamic Data Mode**, showing only real, user-generated content instead of static demo data.

## What This Means
- ✅ **No Static Data**: No pre-populated demo cards or activities
- ✅ **Real User Content**: Only shows data created by actual users
- ✅ **Empty State Guidance**: Clear instructions when no data exists
- ✅ **Progressive Enhancement**: Features unlock as users add content

## Getting Started

### 1. Start the Application
```bash
# Backend
cd backend
npm run start-dynamic

# Frontend (in another terminal)
cd frontend
npm run dev
```

### 2. Create Your First Content
1. **Register** a new account (no demo users)
2. **Upload Files** to generate knowledge cards:
   - Commit histories (JSON)
   - Slack exports (CSV)
   - Documentation (MD, TXT)
3. **Use AI Chat** to ask questions and generate insights
4. **View Activity** as it's created in real-time

### 3. Watch Your Knowledge Base Grow
- Dashboard shows real statistics
- Knowledge cards reflect actual uploads
- Activity history tracks genuine interactions
- All charts and metrics are based on your data

## Empty States
When you first start, you'll see helpful empty states that guide you to:
- Upload your first files
- Start your first AI conversation
- Build your knowledge repository organically

## Data Sources
The application accepts these file types for dynamic content generation:
- **JSON**: Commit histories, API responses, configuration files
- **CSV**: Slack exports, user data, metrics
- **TXT**: Meeting notes, documentation, logs
- **MD**: README files, documentation, project notes

## Benefits of Dynamic Mode
1. **Authentic Experience**: See exactly how the app works with real data
2. **Privacy Focused**: No demo data that might confuse or mislead
3. **Scalable**: Grows with your actual usage patterns
4. **Realistic**: Shows true performance and capabilities

## Commands
```bash
# Clear any existing static data
npm run clear-static-data

# Start in dynamic mode (recommended)
npm run start-dynamic

# Regular start (may include residual demo data)
npm run dev
```

## File Upload Examples
To quickly populate your knowledge base, try uploading:
- Your project's commit history from Git
- Slack channel exports
- Project documentation
- Meeting notes or decision logs

The AI will automatically process these files and create relevant knowledge cards based on the actual content.