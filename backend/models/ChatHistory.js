// models/ChatHistory.js
import mongoose from 'mongoose';

const chatHistorySchema = new mongoose.Schema({
    query: {
        type: String,
        required: true
    },
    response: {
        type: String,
        required: true
    },
    relevantCards: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'KnowledgeCard'
    }],
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes
chatHistorySchema.index({ timestamp: -1 });

const ChatHistory = mongoose.model('ChatHistory', chatHistorySchema);

export default ChatHistory;