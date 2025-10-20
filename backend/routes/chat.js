// routes/chat.js
import express from 'express';
import KnowledgeCard from '../models/KnowledgeCard.js';
import ChatHistory from '../models/ChatHistory.js';
import Activity from '../models/Activity.js';

const router = express.Router();

// Search knowledge base
async function searchKnowledgeBase(query) {
    const keywords = query.toLowerCase().split(' ');
    const { Op } = await import('sequelize');

    const results = await KnowledgeCard.findAll({
        where: {
            [Op.or]: [
                {
                    title: {
                        [Op.iLike]: `%${keywords.join('%')}%`
                    }
                },
                {
                    summary: {
                        [Op.iLike]: `%${keywords.join('%')}%`
                    }
                }
            ]
        },
        limit: 5,
        order: [['created_at', 'DESC']]
    });

    return results;
}

// Generate response
function generateResponse(query, relevantCards) {
    if (relevantCards.length === 0) {
        return "I couldn't find specific information about that in our knowledge base. Could you try rephrasing your question or ask about recent commits, discussions, or documentation?";
    }

    let response = "Based on the project knowledge base, here's what I found:\n\n";

    relevantCards.slice(0, 3).forEach((card, index) => {
        response += `${index + 1}. **${card.title}** (by ${card.author}, ${card.date})\n`;
        response += `   ${card.summary}\n\n`;
    });

    if (relevantCards.length > 3) {
        response += `And ${relevantCards.length - 3} more related items.`;
    }

    return response;
}

// Chat query endpoint
router.post('/query', async (req, res) => {
    try {
        const { query } = req.body;

        if (!query || query.trim().length === 0) {
            return res.status(400).json({ error: 'Query is required' });
        }

        // Search knowledge base
        const relevantCards = await searchKnowledgeBase(query);

        // Generate response (could be enhanced with AI service)
        let response = generateResponse(query, relevantCards);

        // Try to enhance with AI if available
        try {
            const aiService = await import('../services/aiService.js');
            if (aiService.default.isConfigured) {
                const aiResponse = await aiService.default.chatResponse(
                    query,
                    [], // chat context
                    relevantCards
                );
                response = aiResponse;
            }
        } catch (aiError) {
            console.log('AI service not available, using fallback response');
        }

        // Save chat history
        const chatRecord = await ChatHistory.create({
            query,
            response,
            relevant_cards: relevantCards.map(card => card.id)
        });

        // Log activity
        await Activity.create({
            type: 'query',
            action: 'Query',
            detail: `Asked: ${query.substring(0, 50)}${query.length > 50 ? '...' : ''}`,
            user: 'User'
        });

        res.json({
            response,
            relevant_cards: relevantCards.slice(0, 3).map(card => ({
                id: card.id,
                title: card.title,
                summary: card.summary
            }))
        });
    } catch (error) {
        console.error('Chat query error:', error);
        res.status(500).json({
            error: 'Failed to process query',
            message: error.message
        });
    }
});

// Get chat history
router.get('/history', async (req, res) => {
    try {
        const { limit = 50 } = req.query;

        const history = await ChatHistory.findAll({
            order: [['created_at', 'DESC']],
            limit: parseInt(limit)
        });

        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Clear chat history
router.delete('/history', async (req, res) => {
    try {
        const result = await ChatHistory.destroy({ where: {} });
        res.json({ message: `Deleted ${result} messages` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;