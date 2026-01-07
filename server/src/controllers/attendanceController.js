const attendanceService = require('../services/attendanceService');
const fs = require('fs');
const path = require('path');

// @desc    Clock in
// @route   POST /api/attendance/clockin
// @access  Private
const clockIn = async (req, res) => {
    try {
        let { batch, topic, location } = req.body;
        const photo = req.file ? req.file.path : null;

        // Parse location if it's a string (from FormData)
        if (typeof location === 'string') {
            try {
                location = JSON.parse(location);
            } catch (e) {
                console.error('Error parsing location:', e);
                location = null;
            }
        }

        // Check if already clocked in (active session)
        const activeSession = await attendanceService.findActiveSession(req.user.id || req.user._id);

        if (activeSession) {
            return res.status(400).json({ message: 'You already have an active session. Please clock out first.' });
        }

        const attendance = await attendanceService.createAttendance({
            userId: req.user.id || req.user._id,
            username: req.user.username,
            name: req.user.name,
            batch: batch || req.user.batch,
            topic: topic || 'Daily Attendance',
            clockInTime: new Date(),
            clockInLocation: location,
            clockInPhoto: photo,
            status: 'Present'
        });

        res.status(201).json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Clock out
// @route   PUT /api/attendance/:id/clockout
// @access  Private
const clockOut = async (req, res) => {
    try {
        let { location } = req.body;
        const photo = req.file ? req.file.path : null;

        // Parse location if it's a string (from FormData)
        if (typeof location === 'string') {
            try {
                location = JSON.parse(location);
            } catch (e) {
                console.error('Error parsing location:', e);
                location = null;
            }
        }

        const attendance = await attendanceService.findAttendanceById(req.params.id);
        const userId = req.user.id || req.user._id;

        if (attendance && attendance.userId.toString() === userId.toString()) {
            const updates = {
                clockOutTime: new Date(),
                clockOutLocation: location,
                clockOutPhoto: photo
            };

            const updatedAttendance = await attendanceService.updateAttendance(req.params.id, updates);
            res.json(updatedAttendance);
        } else {
            res.status(404).json({ message: 'Attendance record not found or unauthorized' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
const getAttendance = async (req, res) => {
    try {
        let attendance;
        if (req.user.role === 'admin') {
            attendance = await attendanceService.getAllAttendance();
        } else {
            attendance = await attendanceService.getAttendanceByUser(req.user.id || req.user._id);
        }
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats
// @access  Private
const getStats = async (req, res) => {
    try {
        const userId = req.user.role === 'admin' ? null : (req.user.id || req.user._id);
        const stats = await attendanceService.getAttendanceStats(userId);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { clockIn, clockOut, getAttendance, getStats };
