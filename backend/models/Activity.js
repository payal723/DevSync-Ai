// models/Activity.js
import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['query', 'upload', 'generated'],
        required: true
    },
    action: {
        type: String,
        required: true
    },
    detail: {
        type: String,
        required: true
    },
    user: {
        type: String,
        default: 'User'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes
activitySchema.index({ timestamp: -1 });
activitySchema.index({ type: 1 });

const Activity = mongoose.model('Activity', activitySchema);

export default Activity;