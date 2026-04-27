const mongoose = require('mongoose');

const QuizResultSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    profileImage: { type: String, default: '' },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    quizType: { type: String, enum: ['daily', 'weekly', 'monthly'], required: true },
    difficulty: { type: String, default: 'medium' },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    answersSelected: [String],
    correctAnswers: [String],
    details: [{
        question: String,
        selectedAnswer: Number,
        correctAnswer: Number,
        isCorrect: Boolean,
        explanation: String
    }],
    timeTaken: { type: Number }, // in seconds
    attemptedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('QuizResult', QuizResultSchema);
