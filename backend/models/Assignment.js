const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
    client: { type: String, required: true },
    project: { type: String, required: true },
    costCenter: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Assignment', AssignmentSchema);
