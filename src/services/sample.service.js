const Sample = require('../models/sample.model');

async function saveSample(sampleData) {
    const payload = Array.isArray(sampleData)
        ? {
              features: sampleData,
              featureCount: sampleData.length
          }
        : sampleData;

    const sample = await Sample.create(payload);

    return sample;
}

module.exports = {
    saveSample
};