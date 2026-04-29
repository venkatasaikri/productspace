const mongoose = require('mongoose');

const SheetSchema = new mongoose.Schema({
    empId: { type: String, required: true },
    name: { type: String, required: true },
    client: { type: String, required: true },
    project: { type: String, required: true },
    costCenter: { type: String, required: true },
    weekDate: { type: String, required: true },
    weekEndDate: { type: String, required: true },
    dailyHours: { type: Array, required: true },
    totalHours: { type: Number, required: true },
    status: { type: String, default: 'Pending' }
});

module.exports = mongoose.model('Timesheet', SheetSchema);