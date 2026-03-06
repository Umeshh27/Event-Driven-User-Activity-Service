const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const activitySchema = new mongoose.Schema({
    id: { 
        type: String, 
        unique: true, 
        required: true,
        default: uuidv4 
    },
    userId: { type: String, required: true, index: true },
    eventType: { type: String, required: true },
    timestamp: { type: Date, required: true },
    processedAt: { type: Date, default: Date.now },
    payload: { type: mongoose.Schema.Types.Mixed }
}, { 
    timestamps: true 
});

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;
