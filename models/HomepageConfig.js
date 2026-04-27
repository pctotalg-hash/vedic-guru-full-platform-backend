const mongoose = require('mongoose');

const HomepageConfigSchema = new mongoose.Schema({
    configId: { type: String, required: true, unique: true },
    title: { type: String },
    quote: { type: String },
    imageUrl: { type: String }
});

module.exports = mongoose.model('HomepageConfig', HomepageConfigSchema);
