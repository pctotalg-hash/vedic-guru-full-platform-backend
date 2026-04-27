const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        // Accept both 'name' and 'username' from frontend
        const { name, username, email, password, profilePic } = req.body;
        const displayName = name || username || 'User';

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            name: displayName,
            email,
            password: hashedPassword,
            profilePic: profilePic || ''
        });

        await user.save();

        const payload = { id: user.id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            token,
            user: {
                _id: user.id,
                id: user.id,
                name: user.name,
                username: user.name,
                email: user.email,
                profilePic: user.profilePic
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.login = async (req, res) => {
    try {
        // Accept 'email' or 'username' — try email first, then name
        const { email, username, password } = req.body;

        let user = null;
        if (email) {
            user = await User.findOne({ email });
        }
        if (!user && username) {
            // Try matching by name if username is provided instead of email
            user = await User.findOne({ email: username }) || await User.findOne({ name: username });
        }

        if (!user) return res.status(400).json({ success: false, message: 'Invalid Credentials' });

        // Google-only accounts don't have a password
        if (!user.password) {
            return res.status(400).json({ success: false, message: 'This account uses Google Sign-In. Please use the Google button.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid Credentials' });

        const payload = { id: user.id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            token,
            user: {
                _id: user.id,
                id: user.id,
                name: user.name,
                username: user.name,
                email: user.email,
                profilePic: user.profilePic
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
