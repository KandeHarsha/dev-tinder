const express = require('express');
const { userAuth } = require('../middleware/auth');
const userRouter = express.Router();
const User = require('../models/user');
const ConnectionRequest = require('../models/connectionRequest');
const USER_LIMIT = 50;
const USER_SAFE_DATA = ["firstName", "lastName", "skills", "bio"];

userRouter.get('/requests', userAuth, async (req, res) => {
    try {
        const connectionRequests = await ConnectionRequest.find({
            toUserId: req.userId, 
            status: 'interested' 
        }).populate('fromUserId', ["firstName", "lastName", "skills", "bio"]);
        res.status(200).json({message: 'Connection requests fetched successfully', data: connectionRequests});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

userRouter.get('/connections', userAuth, async (req, res) => {
    try {
        const connectionRequests = await ConnectionRequest.find({
            $or: [
                { fromUserId: req.userId, status: 'accepted' },
                { toUserId: req.userId, status: 'accepted' }
            ]
        }).populate('fromUserId', ["firstName", "lastName", "skills", "bio"])
        .populate('toUserId', ["firstName", "lastName", "skills", "bio"]);

        const connections = connectionRequests.map((cr) => {
            if (cr.fromUserId._id.toString() === req.userId.toString()) {
                return cr.toUserId;
            } else {
                return cr.fromUserId;
            }
        });
        res.status(200).json({message: 'Connections fetched successfully', data: connections});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

userRouter.get('/feed', userAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit)? (parseInt(req.query.limit) > USER_LIMIT ? USER_LIMIT : parseInt(req.query.limit)) : 10;
        const skip = (page - 1) * limit;
        const connections = await ConnectionRequest.find({
            $or: [
                {fromUserId: req.userId},
                {toUserId: req.userId}
            ]
        })
        const hideUsers = new Set();
        connections.forEach((connection) => {
            hideUsers.add(connection.fromUserId.toString());
            hideUsers.add(connection.toUserId.toString());
        })
        const feedUsers = await User.find({
            $and: [
                {_id: { $nin: Array.from(hideUsers) }},
                {_id: { $ne: req.userId }}
            ]
        }).select(USER_SAFE_DATA).limit(limit).skip(skip);
        res.status(200).json({message: 'Feed fetched successfully', data: feedUsers});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

module.exports = userRouter;