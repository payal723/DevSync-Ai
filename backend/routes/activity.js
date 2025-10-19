// routes/activity.js
import express from 'express';
import Activity from '../models/Activity.js';

const router = express.Router();

// Format time ago
function formatTimeAgo(timestamp) {
    const now = new Date();
    const diff = now - new Date(timestamp);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    
    if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
    if (weeks > 0) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'just now';
}

// Get activities
router.get('/', async (req, res) => {
    try {
        const { type_filter, limit = 50, skip = 0 } = req.query;
        
        let query = {};
        
        if (type_filter && type_filter !== 'all') {
            query.type = type_filter;
        }
        
        const activities = await Activity.find(query)
            .sort({ timestamp: -1 })
            .skip(parseInt(skip))
            .limit(parseInt(limit));
        
        // Format time for each activity
        const formattedActivities = activities.map(activity => ({
            ...activity.toObject(),
            time: formatTimeAgo(activity.timestamp)
        }));
        
        res.json(formattedActivities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get activity stats
router.get('/stats', async (req, res) => {
    try {
        const total = await Activity.countDocuments();
        const queries = await Activity.countDocuments({ type: 'query' });
        const uploads = await Activity.countDocuments({ type: 'upload' });
        const generated = await Activity.countDocuments({ type: 'generated' });
        
        // Get this week's activities
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const thisWeek = await Activity.countDocuments({
            timestamp: { $gte: weekAgo }
        });
        
        res.json({
            total,
            queries,
            uploads,
            generated,
            this_week: thisWeek
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get weekly activity
router.get('/weekly', async (req, res) => {
    try {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const weeklyData = [];
        
        for (let i = 0; i < 7; i++) {
            const dayStart = new Date();
            dayStart.setDate(dayStart.getDate() - (6 - i));
            dayStart.setHours(0, 0, 0, 0);
            
            const dayEnd = new Date(dayStart);
            dayEnd.setDate(dayEnd.getDate() + 1);
            
            const count = await Activity.countDocuments({
                timestamp: { $gte: dayStart, $lt: dayEnd }
            });
            
            weeklyData.push({
                day: days[i],
                count
            });
        }
        
        res.json(weeklyData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Clear activities
router.delete('/', async (req, res) => {
    try {
        const result = await Activity.deleteMany({});
        res.json({ message: `Deleted ${result.deletedCount} activities` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;