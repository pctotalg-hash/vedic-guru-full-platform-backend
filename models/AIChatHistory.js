const mongoose = require('mongoose');

const AIChatHistorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    reply: { type: String, required: true },
    topic: { type: String }, // Optional: inferred topic
    contextUsed: { type: Object }, // Performance context sent to AI
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AIChatHistory', AIChatHistorySchema);
