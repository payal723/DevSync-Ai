// routes/knowledge.js - Working Knowledge Routes
import express from 'express';
import { Op } from 'sequelize';
import KnowledgeCard from '../models/KnowledgeCard.js';
import Activity from '../models/Activity.js';

const router = express.Router();

// Get all knowledge cards with filters
router.get('/cards', async (req, res) => {
    try {
        const { type_filter, search, skip = 0, limit = 100 } = req.query;

        let whereClause = {};

        // Type filter
        if (type_filter && type_filter !== 'all') {
            whereClause.type = type_filter;
        }

        // Search filter
        if (search) {
            whereClause[Op.or] = [
                { title: { [Op.iLike]: `%${search}%` } },
                { summary: { [Op.iLike]: `%${search}%` } },
                { content: { [Op.iLike]: `%${search}%` } }
            ];
        }

        const cards = await KnowledgeCard.findAll({
            where: whereClause,
            order: [['created_at', 'DESC']],
            offset: parseInt(skip),
            limit: parseInt(limit)
        });

        console.log(`✅ Fetched ${cards.length} knowledge cards`);
        res.json(cards);
    } catch (error) {
        console.error('Knowledge cards fetch error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get single knowledge card
router.get('/cards/:id', async (req, res) => {
    try {
        const card = await KnowledgeCard.findByPk(req.params.id);

        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        res.json(card);
    } catch (error) {
        console.error('Knowledge card fetch error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Create knowledge card
router.post('/cards', async (req, res) => {
    try {
        const cardData = req.body;

        // Basic validation
        if (!cardData.title || !cardData.summary || !cardData.content) {
            return res.status(400).json({
                error: 'Title, summary, and content are required'
            });
        }

        const card = await KnowledgeCard.create(cardData);

        // Log activity
        try {
            await Activity.create({
                type: 'generated',
                action: 'Created',
                detail: `New knowledge card: ${card.title}`,
                user: 'System'
            });
        } catch (activityError) {
            console.warn('Failed to log activity:', activityError.message);
        }

        console.log('✅ Knowledge card created:', card.id);
        res.status(201).json({
            id: card.id,
            message: 'Knowledge card created successfully'
        });
    } catch (error) {
        console.error('Knowledge card creation error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get knowledge stats
router.get('/stats', async (req, res) => {
    try {
        const total = await KnowledgeCard.count();
        const commits = await KnowledgeCard.count({ where: { type: 'commit' } });
        const discussions = await KnowledgeCard.count({ where: { type: 'slack' } });
        const docs = await KnowledgeCard.count({ where: { type: 'doc' } });

        res.json({
            total,
            commits,
            discussions,
            docs
        });
    } catch (error) {
        console.error('Knowledge stats error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete knowledge card
router.delete('/cards/:id', async (req, res) => {
    try {
        const deleted = await KnowledgeCard.destroy({
            where: { id: req.params.id }
        });

        if (!deleted) {
            return res.status(404).json({ error: 'Card not found' });
        }

        console.log('✅ Knowledge card deleted:', req.params.id);
        res.json({ message: 'Card deleted successfully' });
    } catch (error) {
        console.error('Knowledge card deletion error:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;