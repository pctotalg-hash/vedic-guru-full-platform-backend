const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    quizType: { type: String, enum: ['daily', 'weekly', 'monthly'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    pointsAwarded: { type: Number, default: 0 },
    questions: [{
        question: String,
        options: [String],
        correctAnswer: String,
        explanation: String
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quiz', QuizSchema);
