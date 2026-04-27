const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/profile', authMiddleware, userController.getProfile);
router.get('/stats', authMiddleware, userController.getStats);
router.get('/history', authMiddleware, userController.getHistory);
router.get('/insights', authMiddleware, userController.getInsights);
router.put('/update', authMiddleware, userController.updateProfile);

module.exports = router;
