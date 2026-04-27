const mongoose = require('mongoose');
const User = require('../models/User');
const QuizResult = require('../models/QuizResult');

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get user statistics
// @route   GET /api/user/stats
// @access  Private
exports.getStats = async (req, res) => {
    try {
        const stats = await QuizResult.aggregate([
            { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
            {
                $group: {
                    _id: null,
                    totalQuizzes: { $sum: 1 },
                    totalScoreRatio: { $sum: { $divide: ["$score", "$maxScore"] } },
                    bestScore: { $max: "$score" },
                    totalTime: { $sum: { $ifNull: ["$timeTaken", 0] } },
                    totalCorrect: {
                        $sum: {
                            $size: {
                                $filter: {
                                    input: { $ifNull: ["$details", []] },
                                    as: "d",
                                    cond: { $eq: ["$$d.isCorrect", true] }
                                }
                            }
                        }
                    },
                    totalMaxScore: { $sum: { $ifNull: ["$maxScore", 0] } }
                }
            }
        ]);

        if (!stats || stats.length === 0) {
            return res.json({
                success: true,
                data: {
                    totalQuizzes: 0,
                    avgScore: 0,
                    bestScore: 0,
                    totalCorrect: 0,
                    totalTime: 0,
                    accuracy: 0
                }
            });
        }

        const s = stats[0];
        res.json({
            success: true,
            data: {
                totalQuizzes: s.totalQuizzes,
                avgScore: Math.round((s.totalScoreRatio / s.totalQuizzes) * 100),
                bestScore: s.bestScore,
                totalCorrect: s.totalCorrect,
                totalTime: s.totalTime,
                accuracy: Math.round((s.totalCorrect / s.totalMaxScore) * 100) || 0
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get user quiz history
// @route   GET /api/user/history
// @access  Private
exports.getHistory = async (req, res) => {
    try {
        const history = await QuizResult.find({ userId: req.user.id })
            .sort({ attemptedAt: -1 })
            .limit(20);
        res.json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/user/update
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const { name, profilePic } = req.body;
        const user = await User.findById(req.user.id);
        
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (name) user.name = name;
        if (profilePic) user.profilePic = profilePic;

        await user.save();
        res.json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get AI Performance Insights
// @route   GET /api/user/insights
// @access  Private
exports.getInsights = async (req, res) => {
    try {
        const results = await QuizResult.find({ userId: req.user.id }).sort({ attemptedAt: -1 }).limit(10);
        
        if (results.length < 3) {
            return res.json({ success: true, data: { insight: "Attempt more quizzes to get personalized AI insights!" } });
        }

        const avgAccuracy = results.reduce((acc, curr) => acc + (curr.score / curr.maxScore), 0) / results.length;
        
        let insight = "";
        if (avgAccuracy < 0.5) {
            insight = "Focus on the fundamental Sutras. Your accuracy in division and complex multiplication needs improvement.";
        } else if (avgAccuracy < 0.8) {
            insight = "Great progress! You are strong in basic Vedic tricks. Try practicing Nikhilam multiplication for faster results.";
        } else {
            insight = "Excellent! You are a Vedic Master. Challenge yourself with the Monthly Pro Quizzes to reach the global top 10.";
        }

        res.json({ success: true, data: { insight } });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
