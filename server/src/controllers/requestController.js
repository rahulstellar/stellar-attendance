const requestService = require('../services/requestService');

// @desc    Get requests
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res) => {
    try {
        let requests;
        if (req.user.role === 'admin') {
            requests = await requestService.getAllRequests();
        } else {
            requests = await requestService.getRequestsByUser(req.user.id || req.user._id);
        }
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

        const request = await requestService.createRequest({
            userId: req.user.id || req.user._id,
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
        const request = await requestService.findRequestById(req.params.id);

        if (request) {
            const updatedRequest = await requestService.updateRequestStatus(req.params.id, req.body.status || request.status);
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
        const request = await requestService.findRequestById(req.params.id);
        const userId = req.user.id || req.user._id;

        if (request && request.userId.toString() === userId.toString()) {
            await requestService.deleteRequest(req.params.id);
            res.json({ message: 'Request removed' });
        } else {
            res.status(404).json({ message: 'Request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getRequests, createRequest, updateRequest, deleteRequest };
