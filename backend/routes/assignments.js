const router = require('express').Router();
const Assignment = require('../models/Assignment');


router.post('/add', async (req, res) => {
    try {
        
        const newAssignment = new Assignment(req.body);
        const saved = await newAssignment.save();
        res.status(200).json(saved);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.get('/all', async (req, res) => {
    try {
        const list = await Assignment.find().sort({ createdAt: -1 });
        res.status(200).json(list);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.delete('/:id', async (req, res) => {
    try {
        await Assignment.findByIdAndDelete(req.params.id);
        res.status(200).json("Deleted");
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;