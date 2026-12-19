const express = require('express');
const profileRouter = express.Router();
const User = require('../models/user');
const { userAuth } = require('../middleware/auth');
const { hashPassword } = require('../utils/helper');

profileRouter.get('/', userAuth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

profileRouter.patch('/', userAuth, async (req, res) => {
    try {
        const ALLOWED_FIELDS = ['firstName', 'lastName', 'age', 'gender', 'photoUrl', 'bio', 'interests'];
        const isAllowed = Object.keys(req.body).every(field => ALLOWED_FIELDS.includes(field));
        if (!isAllowed) {
            return res.status(400).json({ error: 'Invalid fields in request body' });
        }

        const user = await User.findByIdAndUpdate(req.userId, req.body, { runValidators: true });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({
            message: `${user.firstName}, your profile updated successfuly`,
            data: user,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

profileRouter.patch('/password', userAuth, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.status(400).json({ error: 'Old password and new password are required' });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const isMatch = await user.validatePassword(oldPassword);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid old password' });
        }

        const hashedPassword = await hashPassword(newPassword);
        await User.findByIdAndUpdate(req.userId, { password: hashedPassword }, { runValidators: true });
        res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = profileRouter;