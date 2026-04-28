const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const router = express.Router();

// @route   GET /auth/google
// @desc    Redirect to Google consent screen
router.get(
    '/google',
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })
);

// @route   GET /auth/google/callback
// @desc    Google redirects here after consent
router.get(
    '/google/callback',
    passport.authenticate('google', {
        failureRedirect: 'https://vedic-guru-full-platform-frontend.vercel.app?auth=failed',
        session: false
    }),
    (req, res) => {
        // Generate JWT for the authenticated user
        const payload = { id: req.user.id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        const user = {
            _id: req.user.id,
            id: req.user.id,
            name: req.user.name,
            username: req.user.name,
            email: req.user.email,
            profilePic: req.user.profilePic
        };

        // Redirect to frontend with token + user as query params
        const userEncoded = encodeURIComponent(JSON.stringify(user));
        res.redirect(
            `https://vedic-guru-full-platform-frontend.vercel.app?token=${token}&user=${userEncoded}`
        );
    }
);

module.exports = router;
