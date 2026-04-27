const Sutra = require('../models/Sutra');
const SubSutra = require('../models/SubSutra');
const Video = require('../models/Video');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const CalculatorHistory = require('../models/CalculatorHistory');
const Tesseract = require('tesseract.js');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { solveVedic } = require('../services/vedicSolver');

exports.getSutras = async (req, res) => {
    try {
        const sutras = await Sutra.find();
        res.json({ success: true, data: sutras });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch sutras' });
    }
};

exports.getSubSutras = async (req, res) => {
    try {
        const subSutras = await SubSutra.find();
        res.json({ success: true, data: subSutras });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch sub-sutras' });
    }
};

exports.getSutraById = async (req, res) => {
    try {
        const sutra = await Sutra.findOne({ sutra_id: req.params.id }) || await SubSutra.findOne({ sub_sutra_id: req.params.id });
        if (!sutra) return res.status(404).json({ success: false, message: 'Sutra not found' });
        res.json({ success: true, data: sutra });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.addSutra = async (req, res) => {
    try {
        const newSutra = new Sutra(req.body);
        const sutra = await newSutra.save();
        res.json({ success: true, data: sutra });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to add sutra' });
    }
};

exports.getVideos = async (req, res) => {
    try {
        const videos = await Video.find().sort({ createdAt: -1 });
        res.json({ success: true, data: videos });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch videos' });
    }
};

exports.uploadVideo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No video file uploaded' });
        }

        const { title, description, category } = req.body;
        const user = await User.findById(req.user.id);

        const videoUrl = `/uploads/videos/${req.file.filename}`;

        const video = new Video({
            title,
            description,
            videoUrl,
            category,
            userId: req.user.id,
            username: user.name,
            type: 'user'
        });

        await video.save();
        console.log(`[Video] Upload successful: ${video._id} by ${user.name}`);
        res.json({ success: true, data: video });
    } catch (err) {
        console.error("[Video] Upload error:", err);
        res.status(500).json({ success: false, message: 'Server Error during video upload' });
    }
};



exports.saveCalculatorHistory = async (req, res) => {
    try {
        const { expression, result, sutraUsed } = req.body;
        const history = new CalculatorHistory({
            userId: req.user.id,
            expression,
            result,
            sutraUsed
        });
        await history.save();
        res.json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to save calculation' });
    }
};



const Doubt = require('../models/Doubt');
exports.saveDoubt = async (req, res) => {
    try {
        const { question } = req.body;
        const user = await User.findById(req.user.id);
        const doubt = new Doubt({
            userId: req.user.id,
            username: user.name,
            question
        });
        await doubt.save();
        res.json({ success: true, data: doubt });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to save doubt' });
    }
};

exports.uploadDoubt = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const user = await User.findById(req.user.id);
        const imagePath = req.file.path;
        const imageUrl = `/uploads/${req.file.filename}`;

        console.log("Image upload status: Success", imagePath);

        // 1. OCR Processing using Tesseract.js
        console.log("Starting OCR...");
        const { data: { text } } = await Tesseract.recognize(imagePath, 'eng');
        const extractedQuestion = text ? text.trim() : "";
        console.log("Extracted:", extractedQuestion);

        if (!extractedQuestion) {
            return res.status(400).json({ success: false, message: 'Could not detect text from image' });
        }

        // 2. Use Vedic Solver for AI answer
        let solutionText = "";
        try {
            const solution = solveVedic(extractedQuestion);
            if (solution && solution.finalAnswer) {
                solutionText = `Sutra: ${solution.sutra}\n\n${solution.steps}\n\nFinal Answer: ${solution.finalAnswer}`;
            } else {
                solutionText = "Unable to generate solution. Try again.";
            }
        } catch (e) {
            solutionText = "Unable to generate solution. Try again.";
        }
        console.log("Solution:", solutionText);

        const doubt = new Doubt({
            userId: req.user.id,
            username: user.name,
            imageUrl: imageUrl,
            extractedText: extractedQuestion,
            aiAnswer: solutionText,
            question: "Visual Doubt via Image Upload"
        });

        await doubt.save();
        res.json({ 
            success: true, 
            data: doubt,
            extractedQuestion: extractedQuestion,
            solution: solutionText 
        });
    } catch (err) {
        console.error("Upload processing error:", err);
        res.status(500).json({ success: false, message: 'Something went wrong. Try again' });
    }
};

exports.getDoubts = async (req, res) => {
    try {
        const doubts = await Doubt.find().sort({ createdAt: -1 });
        res.json({ success: true, data: doubts });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch doubts' });
    }
};

const Chat = require('../models/Chat');
exports.fetchChats = async (req, res) => {
    try {
        const chats = await Chat.find().sort({ createdAt: 1 });
        res.json({ success: true, data: chats });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch messages' });
    }
};

exports.saveChat = async (req, res) => {
    try {
        const { message, replyTo } = req.body;
        const user = await User.findById(req.user.id);
        const chat = new Chat({
            userId: req.user.id,
            username: user.name,
            message,
            replyTo
        });
        await chat.save();
        res.json({ success: true, data: chat });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to send message' });
    }
};

exports.updateChat = async (req, res) => {
    try {
        const { message } = req.body;
        const chat = await Chat.findById(req.params.id);
        
        if (!chat) return res.status(404).json({ success: false, message: 'Message not found' });
        
        // Ownership check
        if (chat.userId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }
        
        chat.message = message;
        await chat.save();
        res.json({ success: true, data: chat });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to update message' });
    }
};

exports.deleteChat = async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);
        
        if (!chat) return res.status(404).json({ success: false, message: 'Message not found' });
        
        // Ownership check
        if (chat.userId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }
        
        await Chat.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Message deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to delete message' });
    }
};

exports.deleteVideo = async (req, res) => {
    try {
        console.log(`[Video] Delete request for ID: ${req.params.id} by user: ${req.user.id}`);
        const video = await Video.findById(req.params.id);
        
        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        // Ownership check (or admin)
        const isOwner = video.userId && video.userId.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin'; // Assuming role exists, or just check type

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Unauthorized to delete this video' });
        }

        // Delete file from storage
        if (video.videoUrl) {
            const filePath = path.join(__dirname, '..', video.videoUrl);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log(`[Video] File deleted from disk: ${filePath}`);
            }
        }

        await Video.findByIdAndDelete(req.params.id);
        console.log(`[Video] Database entry deleted: ${req.params.id}`);
        
        res.json({ success: true, message: 'Video deleted successfully' });
    } catch (err) {
        console.error("Video delete error:", err);
        res.status(500).json({ success: false, message: 'Failed to delete video' });
    }
};
