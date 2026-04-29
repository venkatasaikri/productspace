const router = require('express').Router();
const User = require('../models/User');


router.post('/signup', async (req, res) => {
    try {
        const newUser = new User({
            name: req.body.name,
            empId: req.body.empId,
            email: req.body.email,
            dob: req.body.dob, 
            password: req.body.password
        });
        const savedUser = await newUser.save();
        res.status(200).json(savedUser);
    } catch (err) {
        if (err.code === 11000) {
            res.status(500).json({ error: "Employee ID or Email already exists" });
        } else {
            res.status(500).json(err);
        }
    }
});


router.post('/login', async (req, res) => {
    try {
        const user = await User.findOne({ empId: req.body.empId });
        if (!user) return res.status(404).json("User not found");
        
        if (user.password !== req.body.password) {
            return res.status(400).json("Wrong Password");
        }
        const { password, ...others } = user._doc;
        res.status(200).json(others);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.post('/reset-password', async (req, res) => {
    try {
        
        const user = await User.findOne({ empId: req.body.empId });
        if (!user) return res.status(404).json("User not found");

        
        if (user.dob !== req.body.dob) {
            return res.status(400).json("Date of Birth does not match records");
        }

        
        user.password = req.body.newPassword;
        await user.save();

        res.status(200).json("Password has been reset successfully");
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;