const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    username: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    batch: {
        type: String,
        default: 'N/A'
    },
    topic: {
        type: String,
        default: 'Daily Attendance'
    },
    clockInTime: {
        type: Date,
        required: true
    },
    clockInLocation: {
        lat: Number,
        lng: Number
    },
    clockInPhoto: {
        type: String
    },
    clockOutTime: {
        type: Date
    },
    clockOutLocation: {
        lat: Number,
        lng: Number
    },
    clockOutPhoto: {
        type: String
    },
    status: {
        type: String,
        enum: ['Present', 'Absent'],
        default: 'Present'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Attendance', attendanceSchema);
