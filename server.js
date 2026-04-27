const path = require('path');
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require('express-session');

const passport = require('./config/passport');
const authRoutes = require('./routes/authRoutes');
const googleAuthRoutes = require('./routes/googleAuthRoutes');
const dataRoutes = require('./routes/dataRoutes');
const quizRoutes = require('./routes/quizRoutes');
const userRoutes = require('./routes/userRoutes');
const aiTutorRoutes = require('./routes/aiTutorRoutes');
const connectDB = require('./config/db');

// Debug log for MONGO_URI to ensure it's loaded
console.log('DEBUG: MONGO_URI is', process.env.MONGO_URI ? 'Defined' : 'UNDEFINED');

const app = express();

// CORS — allow frontend origins
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:8000', 'http://127.0.0.1:3000', 'http://localhost:5500'],
    credentials: true
}));

app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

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

// Ensure connectDB() is called and seed data
connectDB().then(() => {
    const seedSutras = require('./services/sutraSeeder');
    seedSutras();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/auth', googleAuthRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/user', userRoutes);
app.use('/api/ai-tutor', aiTutorRoutes);
app.use('/api', dataRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Server Error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

