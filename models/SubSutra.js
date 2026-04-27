const mongoose = require('mongoose');

const SubSutraSchema = new mongoose.Schema({
    sub_sutra_id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    Sanskrit_name: { type: String, required: true },
    meaning: { type: String, required: true },
    explanation: { type: String, required: true },
    example: { type: String, required: true },
    category: { type: String, default: 'Sub-Sutra' }
}, { timestamps: true });

module.exports = mongoose.model('SubSutra', SubSutraSchema);
