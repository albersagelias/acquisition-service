const mongoose = require('mongoose');

const sampleSchema = new mongoose.Schema({
    features: {
        type: [Number],
        required: true
    },
    featureCount: {
        type: Number,
        required: true
    },
    targetDate: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Sample', sampleSchema, 'prepared_samples');