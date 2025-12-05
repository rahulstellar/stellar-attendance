const express = require('express');
const router = express.Router();
const { getRequests, createRequest, updateRequest, deleteRequest } = require('../controllers/requestController');
const { protect, admin } = require('../middleware/auth');

router.route('/')
    .get(protect, getRequests)
    .post(protect, createRequest);

router.route('/:id')
    .put(protect, admin, updateRequest)
    .delete(protect, deleteRequest);

module.exports = router;
