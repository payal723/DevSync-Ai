// routes/chat.js
import express from 'express';
import KnowledgeCard from '../models/KnowledgeCard.js';
import ChatHistory from '../models/ChatHistory.js';
import Activity from '../models/Activity.js';

const router = express.Router();

// Search knowledge base
async function searchKnowledgeBase(query) {
    const keywords = query.toLowerCase().split(' ');
    
    const results = await KnowledgeCard.find({
        $or: [
            { title: { $regex: keywords.join('|'), $options: 'i' } },
            { summary: { $regex: keywords.join('|'), $options: 'i' } },
            { tags: { $in: keywords } }
        ]
    }).limit(5);
    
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
        
        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }
        
        // Search knowledge base
        const relevantCards = await searchKnowledgeBase(query);
        
        // Generate response
        const response = generateResponse(query, relevantCards);
        
        // Save chat history
        const chatRecord = await ChatHistory.create({
            query,
            response,
            relevantCards: relevantCards.map(card => card._id)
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
                id: card._id,
                title: card.title,
                summary: card.summary
            }))
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get chat history
router.get('/history', async (req, res) => {
    try {
        const { limit = 50 } = req.query;
        
        const history = await ChatHistory.find()
            .sort({ timestamp: -1 })
            .limit(parseInt(limit))
            .populate('relevantCards', 'title summary');
        
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Clear chat history
router.delete('/history', async (req, res) => {
    try {
        const result = await ChatHistory.deleteMany({});
        res.json({ message: `Deleted ${result.deletedCount} messages` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;