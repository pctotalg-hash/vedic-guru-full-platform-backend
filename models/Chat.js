const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    message: { type: String, required: true },
    replyTo: {
        messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
        messageText: { type: String },
        username: { type: String }
    }
}, { timestamps: true });

module.exports = mongoose.model('Chat', ChatSchema);
