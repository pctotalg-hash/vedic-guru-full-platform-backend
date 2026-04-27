const path = require('path');
// 1. Fix dotenv loading with explicit path relative to this file's location (uploads folder)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require('express-session');
const dns = require("dns")

dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
])

// 4. Update paths correctly since server.js is now in /uploads
const passport = require('../config/passport');
const authRoutes = require('../routes/authRoutes');
const googleAuthRoutes = require('../routes/googleAuthRoutes');
const dataRoutes = require('../routes/dataRoutes');
const aiTutorRoutes = require('../routes/aiTutorRoutes');
const connectDB = require('../config/db');

// Debug log for MONGO_URI to ensure it's loaded
console.log('DEBUG: MONGO_URI is', process.env.MONGO_URI ? 'Defined' : 'UNDEFINED');
if (process.env.MONGO_URI) {
    console.log('DEBUG: MONGO_URI value:', process.env.MONGO_URI);
}

const app = express();

// CORS — allow frontend origins
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:8000', 'http://127.0.0.1:3000'],
    credentials: true
}));

app.use(bodyParser.json());
// Serve uploads from the parent directory's uploads folder
app.use('/uploads', express.static(path.join(__dirname, '.')));

// Express session
app.use(session({
    secret: process.env.SESSION_SECRET || 'vedic-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// 3. Ensure connectDB() is called
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/auth', googleAuthRoutes);
app.use('/api', dataRoutes);
app.use('/api/ai-tutor', aiTutorRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Server Error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
