const router = require('express').Router();
const Timesheet = require('../models/Timesheet');


router.post('/submit', async (req, res) => {
    try {
        const { dailyHours } = req.body;


        const isViolation = dailyHours.some(hour => Number(hour) > 9);

        if (isViolation) {
            return res.status(400).json({ error: "Validation Failed: You cannot log more than 9 hours per day." });
        }

        
        const newSheet = new Timesheet(req.body);
        const savedSheet = await newSheet.save();
        res.status(200).json(savedSheet);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.get('/all', async (req, res) => {
    try {
    
        const sheets = await Timesheet.find().sort({ _id: -1 });
        res.status(200).json(sheets);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.get('/employee/:empId', async (req, res) => {
    try {
        const sheets = await Timesheet.find({ empId: req.params.empId }).sort({ _id: -1 });
        res.status(200).json(sheets);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.put('/:id/status', async (req, res) => {
    try {
        const updatedSheet = await Timesheet.findByIdAndUpdate(
            req.params.id,
            { 
                $set: { status: req.body.status } 
            },
            { new: true }
        );
        res.status(200).json(updatedSheet);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.delete('/:id', async (req, res) => {
    try {
        await Timesheet.findByIdAndDelete(req.params.id);
        res.status(200).json("Timesheet has been deleted");
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;