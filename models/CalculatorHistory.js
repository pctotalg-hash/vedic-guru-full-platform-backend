const mongoose = require('mongoose');

const CalculatorHistorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    expression: { type: String, required: true },
    result: { type: Number, required: true },
    sutraUsed: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('CalculatorHistory', CalculatorHistorySchema);
