const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');
const optionalAuthMiddleware = require('../middleware/optionalAuthMiddleware');

router.get('/history', authMiddleware, quizController.getHistory);
router.get('/leaderboard', optionalAuthMiddleware, quizController.getLeaderboard);
router.get('/leaderboard/:type', optionalAuthMiddleware, quizController.getLeaderboard);
router.get('/:type', authMiddleware, quizController.getQuizByType);
router.post('/submit', authMiddleware, quizController.submitQuiz);

module.exports = router;
