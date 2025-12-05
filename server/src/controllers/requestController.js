const Request = require('../models/Request');

// @desc    Get requests
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res) => {
    try {
        const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
        const requests = await Request.find(query).sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
    try {
        const { type, reason, dates } = req.body;

        const request = await Request.create({
            userId: req.user._id,
            username: req.user.username,
            name: req.user.name,
            type,
            reason,
            dates,
            status: 'Pending'
        });

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update request status
// @route   PUT /api/requests/:id
// @access  Private/Admin
const updateRequest = async (req, res) => {
    try {
        const request = await Request.findById(req.params.id);

        if (request) {
            request.status = req.body.status || request.status;
            const updatedRequest = await request.save();
            res.json(updatedRequest);
        } else {
            res.status(404).json({ message: 'Request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete request
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = async (req, res) => {
    try {
        const request = await Request.findById(req.params.id);

        if (request && request.userId.toString() === req.user._id.toString()) {
            await request.deleteOne();
            res.json({ message: 'Request removed' });
        } else {
            res.status(404).json({ message: 'Request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getRequests, createRequest, updateRequest, deleteRequest };
