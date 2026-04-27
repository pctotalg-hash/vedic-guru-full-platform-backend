const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    username: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, default: null },
    googleId: { type: String, default: null },
    profilePic: { type: String, default: '' },
    role: { type: String, default: 'student' },
    points: { type: Number, default: 0 },
    rank: { type: String, default: 'Scholar' },
    
    // Dashboard Features
    badges: [{
        badgeName: String,
        earnedAt: { type: Date, default: Date.now }
    }],
    streak: {
        count: { type: Number, default: 0 },
        lastQuizDate: { type: Date, default: null }
    },
    totalTimeSpent: { type: Number, default: 0 } // Total time in seconds across all quizzes
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
