const mongoose = require('mongoose');

const DoubtSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String },
    question: { type: String },
    imageUrl: { type: String },
    extractedText: { type: String },
    aiAnswer: { type: String },
    answers: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: String,
        answer: String,
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Doubt', DoubtSchema);
