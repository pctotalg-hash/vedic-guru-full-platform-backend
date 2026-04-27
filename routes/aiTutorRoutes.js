const express = require('express');
const router = express.Router();
const aiTutorController = require('../controllers/aiTutorController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, aiTutorController.askTutor);
router.get('/history', authMiddleware, aiTutorController.getChatHistory);
router.get('/insights', authMiddleware, aiTutorController.getPerformanceInsights);

module.exports = router;
