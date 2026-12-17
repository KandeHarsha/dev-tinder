const express  = require('express');
const { userAuth } = require('../middleware/auth');
const requestRouter = express.Router();
const ConnectionRequest = require('../models/connectionRequest');
const User = require('../models/user');

requestRouter.get('/send/:status/:toUserId',userAuth, async (req, res) => {
    try {
        const fromUserId = req.userId;
        const { status, toUserId } = req.params;

        const toUser = await User.findOne({ _id: toUserId });
        if (!toUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const connectionExists = await ConnectionRequest.findOne({ 
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        });
        if (connectionExists) {
            return res.status(400).json({ error: 'Connection request already exists' });
        }

        // Here you can implement the logic to handle the request based on the status and toUserId
        const newRequest = new ConnectionRequest({ fromUserId, toUserId, status });
        await newRequest.save();
        res.status(200).json({ message: `Request from ${fromUserId} to ${toUserId} with status ${status} received` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = requestRouter;