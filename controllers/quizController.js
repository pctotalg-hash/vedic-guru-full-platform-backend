const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');
const { generateAIQuiz } = require('../services/quizGenerator');
const mongoose = require('mongoose');

// Helper to get start of period
const getPeriodRange = (type) => {
    const now = new Date();
    let start = new Date(now);
    if (type === 'daily') {
        start.setHours(0, 0, 0, 0);
    } else if (type === 'weekly') {
        // Start of week (Monday)
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);
    } else if (type === 'monthly') {
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
    }
    return start;
};

exports.getQuizByType = async (req, res) => {
    try {
        const { type } = req.params;
        const userId = req.user.id;

        if (!['daily', 'weekly', 'monthly'].includes(type)) {
            return res.status(400).json({ message: 'Invalid quiz type' });
        }

        const periodStart = getPeriodRange(type);

        // Find if a quiz for this period already exists
        let quiz = await Quiz.findOne({ 
            quizType: type, 
            createdAt: { $gte: periodStart } 
        }).sort({ createdAt: -1 });

        if (!quiz) {
            // Fetch User Performance for Adaptivity
            const UserPerformance = require('../models/UserPerformance');
            const performance = await UserPerformance.find({ userId });

            // Generate new quiz via AI service
            const quizData = await generateAIQuiz(type, performance);
            quiz = new Quiz({
                ...quizData,
                quizType: type,
                createdAt: new Date()
            });
            await quiz.save();
        }

        // Check if user already attempted this quiz
        const attempt = await QuizResult.findOne({ 
            userId, 
            quizId: quiz._id 
        });

        res.json({
            success: true,
            data: {
                quiz,
                attempted: !!attempt,
                result: attempt
            }
        });
    } catch (err) {
        console.error('Get quiz error:', err);
        res.status(500).json({ success: false, message: 'Error fetching quiz', error: err.message });
    }
};

exports.submitQuiz = async (req, res) => {
    try {
        const { quizId, answers, timeTaken } = req.body;
        const userId = req.user.id;

        const quiz = await Quiz.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        // Check for existing attempt
        const existingAttempt = await QuizResult.findOne({ userId, quizId });
        if (existingAttempt) {
            return res.status(400).json({ message: 'You have already attempted this quiz.' });
        }

        console.log("[Quiz Backend] Received submission payload:", req.body);

        let score = 0;
        const correctAnswers = [];
        const answersSelected = [];

        const results = quiz.questions.map((q, idx) => {
            const qId = q._id ? q._id.toString() : `q-${idx}`;
            const selectedIdx = answers[qId]; // Index from frontend map
            
            const selectedValue = String(q.options[selectedIdx] || "").trim();
            const correctAnswer = String(q.correctAnswer || "").trim();
            const isCorrect = selectedValue === correctAnswer;
            
            if (isCorrect) score++;
            
            correctAnswers.push(q.correctAnswer);
            answersSelected.push(selectedValue);

            return {
                question: q.question,
                selectedAnswer: selectedIdx !== undefined ? selectedIdx : -1,
                correctAnswer: q.options.indexOf(q.correctAnswer),
                isCorrect,
                explanation: q.explanation
            };
        });

        console.log(`[Quiz Backend] Final Score: ${score}/${quiz.questions.length}`);

        // AI suggestion based on score
        let suggestion = "Great job! Keep practicing to master Vedic Math.";
        if (score / quiz.questions.length < 0.5) {
            suggestion = "Focus on the basic Sutras like Nikhilam for faster calculations.";
        } else if (score / quiz.questions.length === 1) {
            suggestion = "Perfect! You're a Vedic Math Pro. Try the next difficulty level.";
        }

        const user = await User.findById(userId);
        const username = user ? user.name : "Anonymous User";
        const profileImage = user ? user.profilePic : "";

        const quizResult = new QuizResult({
            userId,
            username,
            profileImage,
            quizId,
            quizType: quiz.quizType,
            difficulty: quiz.difficulty || 'medium',
            score,
            maxScore: quiz.questions.length,
            answersSelected,
            correctAnswers,
            details: results,
            timeTaken,
            attemptedAt: new Date()
        });

        await quizResult.save();

        // Update User Statistics, Streaks, and Badges
        if (user) {
            // Update Streak
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const lastQuiz = user.streak.lastQuizDate ? new Date(user.streak.lastQuizDate) : null;
            if (lastQuiz) {
                lastQuiz.setHours(0, 0, 0, 0);
                const diffTime = Math.abs(today - lastQuiz);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays === 1) {
                    user.streak.count += 1;
                } else if (diffDays > 1) {
                    user.streak.count = 1;
                }
            } else {
                user.streak.count = 1;
            }
            user.streak.lastQuizDate = today;

            // Update Stats
            user.points += score * 10;
            user.totalTimeSpent += (timeTaken || 0);

            // Award Badges
            const earnedBadges = user.badges.map(b => b.badgeName);
            const newBadges = [];

            // Badge: First Quiz Completed
            if (!earnedBadges.includes('First Quiz Completed')) {
                newBadges.push({ badgeName: 'First Quiz Completed' });
            }

            // Badge: Perfect Score (100%)
            if (score === quiz.questions.length && !earnedBadges.includes('Vedic Perfectionist')) {
                newBadges.push({ badgeName: 'Vedic Perfectionist' });
            }

            // Badge: Streak Milestone
            if (user.streak.count >= 7 && !earnedBadges.includes('7-Day Warrior')) {
                newBadges.push({ badgeName: '7-Day Warrior' });
            }

            if (newBadges.length > 0) {
                user.badges.push(...newBadges);
            }

            await user.save();

            // Update User Performance for Adaptive Learning
            const UserPerformance = require('../models/UserPerformance');
            const topic = quiz.quizType || 'general'; // Or infer topic from question content
            
            let performance = await UserPerformance.findOne({ userId, topic });
            if (!performance) {
                performance = new UserPerformance({ userId, topic });
            }

            const currentAccuracy = (score / quiz.questions.length) * 100;
            performance.attempts += 1;
            performance.accuracy = ((performance.accuracy * (performance.attempts - 1)) + currentAccuracy) / performance.attempts;
            performance.score += score;
            performance.timeTakenAvg = ((performance.timeTakenAvg * (performance.attempts - 1)) + (timeTaken || 0)) / performance.attempts;
            
            // Analyze Weak/Strong Areas
            if (currentAccuracy < 50) {
                if (!performance.weakAreas.includes(topic)) performance.weakAreas.push(topic);
                performance.strongAreas = performance.strongAreas.filter(a => a !== topic);
            } else if (currentAccuracy >= 80) {
                if (!performance.strongAreas.includes(topic)) performance.strongAreas.push(topic);
                performance.weakAreas = performance.weakAreas.filter(a => a !== topic);
            }

            await performance.save();
        }

        res.json({
            success: true,
            data: {
                score,
                maxScore: quiz.questions.length,
                details: results,
                suggestion,
                quizResult,
                newBadges: (user && user.badges.length > 0) ? user.badges : []
            }
        });
    } catch (err) {
        console.error('Submit quiz error:', err);
        res.status(500).json({ success: false, message: 'Error submitting quiz', error: err.message });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const history = await QuizResult.find({ userId })
            .populate('quizId', 'title description')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching history', error: err.message });
    }
};

exports.getLeaderboard = async (req, res) => {
    try {
        const type = req.query.type || req.params.type || 'daily';
        if (!['daily', 'weekly', 'monthly'].includes(type)) {
            return res.status(400).json({ message: 'Invalid quiz type' });
        }

        const periodStart = getPeriodRange(type);
        const userId = req.user ? req.user.id : null;

        // Get all results for the period to calculate ranks
        const results = await QuizResult.aggregate([
            { $match: { quizType: type, attemptedAt: { $gte: periodStart } } },
            { $group: {
                _id: '$userId',
                score: { $sum: '$score' },
                timeTaken: { $sum: '$timeTaken' },
                attempts: { $sum: 1 },
                latestUsername: { $first: '$username' },
                latestProfileImage: { $first: '$profileImage' }
            }},
            { $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user'
            }},
            { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
            { $project: {
                username: { $ifNull: ['$user.name', { $ifNull: ['$latestUsername', 'Anonymous User'] }] },
                profileImage: { $ifNull: ['$user.profilePic', { $ifNull: ['$latestProfileImage', ''] }] },
                score: 1,
                timeTaken: 1,
                attempts: 1
            }},
            { $sort: { score: -1, timeTaken: 1 } }
        ]);

        // Assign ranks and handle ties
        let leaderboard = [];
        let currentRank = 0;
        let lastScore = -1;
        let lastTime = -1;
        let usersInTie = 0;

        results.forEach((item, index) => {
            const isTie = item.score === lastScore && item.timeTaken === lastTime;
            
            if (!isTie) {
                currentRank = index + 1;
                lastScore = item.score;
                lastTime = item.timeTaken;
            }
            
            const entry = {
                ...item,
                rank: currentRank
            };
            leaderboard.push(entry);
        });

        // Find current user's rank
        let userRank = null;
        if (userId) {
            userRank = leaderboard.find(u => u._id.toString() === userId.toString());
        }

        // Limit top list
        const topLimit = parseInt(req.query.limit) || 10;
        const topLeaderboard = leaderboard.slice(0, topLimit);

        res.json({
            success: true,
            data: {
                leaderboard: topLeaderboard,
                userRank: userRank || null
            }
        });
    } catch (err) {
        console.error('Leaderboard error:', err);
        res.status(500).json({ success: false, message: 'Error fetching leaderboard', error: err.message });
    }
};
