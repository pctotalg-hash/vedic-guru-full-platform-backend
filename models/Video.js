const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String },
    category: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: { type: String, default: 'Admin' },
    type: { type: String, enum: ['admin', 'user'], default: 'admin' }
}, { timestamps: true });

module.exports = mongoose.model('Video', VideoSchema);
