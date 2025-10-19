// models/KnowledgeCard.js
import mongoose from 'mongoose';

const knowledgeCardSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['commit', 'slack', 'docs'],
        required: true
    },
    author: {
        type: String,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    summary: {
        type: String,
        required: true
    },
    tags: [{
        type: String
    }],
    sourceFile: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes for better search performance
knowledgeCardSchema.index({ title: 'text', summary: 'text', tags: 'text' });
knowledgeCardSchema.index({ type: 1 });
knowledgeCardSchema.index({ createdAt: -1 });

const KnowledgeCard = mongoose.model('KnowledgeCard', knowledgeCardSchema);

export default KnowledgeCard;