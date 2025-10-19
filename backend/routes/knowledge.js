// routes/knowledge.js
import express from 'express';
import KnowledgeCard from '../models/KnowledgeCard.js';
import Activity from '../models/Activity.js';

const router = express.Router();

// Get all knowledge cards with filters
router.get('/cards', async (req, res) => {
    try {
        const { type_filter, search, skip = 0, limit = 100 } = req.query;
        
        let query = {};
        
        // Type filter
        if (type_filter && type_filter !== 'all') {
            query.type = type_filter;
        }
        
        // Search filter
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { summary: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } }
            ];
        }
        
        const cards = await KnowledgeCard.find(query)
            .sort({ createdAt: -1 })
            .skip(parseInt(skip))
            .limit(parseInt(limit));
        
        res.json(cards);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single knowledge card
router.get('/cards/:id', async (req, res) => {
    try {
        const card = await KnowledgeCard.findById(req.params.id);
        
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }
        
        res.json(card);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create knowledge card
router.post('/cards', async (req, res) => {
    try {
        const card = new KnowledgeCard(req.body);
        await card.save();
        
        // Log activity
        await Activity.create({
            type: 'generated',
            action: 'Created',
            detail: `New knowledge card: ${card.title}`,
            user: 'System'
        });
        
        res.status(201).json({
            id: card._id,
            message: 'Knowledge card created successfully'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get knowledge stats
router.get('/stats', async (req, res) => {
    try {
        const total = await KnowledgeCard.countDocuments();
        const commits = await KnowledgeCard.countDocuments({ type: 'commit' });
        const discussions = await KnowledgeCard.countDocuments({ type: 'slack' });
        const docs = await KnowledgeCard.countDocuments({ type: 'docs' });
        
        res.json({
            total,
            commits,
            discussions,
            docs
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete knowledge card
router.delete('/cards/:id', async (req, res) => {
    try {
        const card = await KnowledgeCard.findByIdAndDelete(req.params.id);
        
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }
        
        res.json({ message: 'Card deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;