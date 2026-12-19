const express  = require('express');
const { userAuth } = require('../middleware/auth');
const requestRouter = express.Router();
const ConnectionRequest = require('../models/connectionRequest');
const User = require('../models/user');

requestRouter.post('/send/:status/:toUserId',userAuth, async (req, res) => {
    try {
        const fromUserId = req.userId;
        const { status, toUserId } = req.params;

        if(!['interested', 'ignored'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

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
        res.status(200).json({ message: `Request from ${fromUserId} to ${toUserId} with status ${status} received`, data: newRequest });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

requestRouter.post('/respond/:status/:requestId', userAuth, async (req, res) => {
    try {
        const loggedInUserId = req.userId;
        const { status, requestId } = req.params;

        if(!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const connectionRequest = await ConnectionRequest.findOne({ _id: requestId, toUserId: loggedInUserId, status: "interested" });
        if (!connectionRequest) {
            return res.status(404).json({ error: 'Connection request not found or already responded' });
        }

        connectionRequest.status = status;
        await connectionRequest.save();
        res.status(200).json({ message: `Request ${requestId} has been ${status}`, data: connectionRequest, status });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = requestRouter;