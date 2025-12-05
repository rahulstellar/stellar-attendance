const express = require('express');
const router = express.Router();
const { clockIn, clockOut, getAttendance, getStats } = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', protect, getAttendance);
router.get('/stats', protect, getStats);
router.post('/clockin', protect, upload.single('photo'), clockIn);
router.put('/:id/clockout', protect, upload.single('photo'), clockOut);

module.exports = router;
