// routes/activity.js - Updated for SQLite/Sequelize
import express from 'express';
import { Op } from 'sequelize';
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

        let whereClause = {};

        if (type_filter && type_filter !== 'all') {
            whereClause.type = type_filter;
        }

        const activities = await Activity.findAll({
            where: whereClause,
            order: [['created_at', 'DESC']],
            offset: parseInt(skip),
            limit: parseInt(limit)
        });

        // Format time for each activity
        const formattedActivities = activities.map(activity => ({
            ...activity.toJSON(),
            time: formatTimeAgo(activity.created_at)
        }));

        res.json(formattedActivities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get activity statistics
router.get('/stats', async (req, res) => {
    try {
        // Get total count
        const total = await Activity.count();

        // Get counts by type
        const queries = await Activity.count({ where: { type: 'query' } });
        const uploads = await Activity.count({ where: { type: 'upload' } });
        const generated = await Activity.count({ where: { type: 'generated' } });

        // Get this week's activities (last 7 days)
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const this_week = await Activity.count({
            where: {
                created_at: {
                    [Op.gte]: oneWeekAgo
                }
            }
        });

        res.json({
            total,
            queries,
            uploads,
            generated,
            this_week
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get weekly activity data
router.get('/weekly', async (req, res) => {
    try {
        const weeklyData = [];
        const today = new Date();

        // Get data for last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const count = await Activity.count({
                where: {
                    created_at: {
                        [Op.gte]: date,
                        [Op.lt]: nextDate
                    }
                }
            });

            weeklyData.push({
                date: date.toISOString().split('T')[0],
                count
            });
        }

        res.json(weeklyData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;