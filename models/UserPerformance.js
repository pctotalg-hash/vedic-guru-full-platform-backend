const mongoose = require('mongoose');

const UserPerformanceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true }, // e.g., 'addition', 'multiplication', 'division'
    accuracy: { type: Number, default: 0 }, // 0 to 100
    score: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    timeTakenAvg: { type: Number, default: 0 }, // in seconds
    weakAreas: [String],
    strongAreas: [String],
    lastAttemptedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Compound index to ensure one record per user per topic
UserPerformanceSchema.index({ userId: 1, topic: 1 }, { unique: true });

module.exports = mongoose.model('UserPerformance', UserPerformanceSchema);
