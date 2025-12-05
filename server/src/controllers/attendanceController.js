const Attendance = require('../models/Attendance');
const fs = require('fs');
const path = require('path');

// @desc    Clock in
// @route   POST /api/attendance/clockin
// @access  Private
const clockIn = async (req, res) => {
    try {
        const { batch, topic, location } = req.body;
        const photo = req.file ? req.file.path : null;

        const attendance = await Attendance.create({
            userId: req.user._id,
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
        const { location } = req.body;
        const photo = req.file ? req.file.path : null;

        const attendance = await Attendance.findById(req.params.id);

        if (attendance && attendance.userId.toString() === req.user._id.toString()) {
            attendance.clockOutTime = new Date();
            attendance.clockOutLocation = location;
            attendance.clockOutPhoto = photo;

            const updatedAttendance = await attendance.save();
            res.json(updatedAttendance);
        } else {
            res.status(404).json({ message: 'Attendance record not found' });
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
        const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
        const attendance = await Attendance.find(query).sort({ createdAt: -1 });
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
        const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
        const attendance = await Attendance.find(query);

        const stats = {
            total: attendance.length,
            present: attendance.filter(a => a.status === 'Present').length,
            thisMonth: attendance.filter(a => {
                const date = new Date(a.clockInTime);
                const now = new Date();
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            }).length
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { clockIn, clockOut, getAttendance, getStats };
