const { firestore } = require('../config/firestore');

const attendanceCollection = firestore.collection('attendance');

/**
 * Attendance Service - Handles all Firestore operations for attendance
 */

// Create attendance record
const createAttendance = async (data) => {
    try {
        const timestamp = new Date();
        const attendanceDoc = {
            ...data,
            createdAt: timestamp,
            updatedAt: timestamp
        };

        const docRef = await attendanceCollection.add(attendanceDoc);

        return {
            id: docRef.id,
            _id: docRef.id,
            ...attendanceDoc
        };
    } catch (error) {
        throw error;
    }
};

// Find attendance by ID
const findAttendanceById = async (id) => {
    try {
        const doc = await attendanceCollection.doc(id).get();

        if (!doc.exists) {
            return null;
        }

        return {
            id: doc.id,
            _id: doc.id,
            ...doc.data()
        };
    } catch (error) {
        throw error;
    }
};

// Find active session (no clock out time)
const findActiveSession = async (userId) => {
    try {
        const snapshot = await attendanceCollection
            .where('userId', '==', userId)
            .where('clockOutTime', '==', null)
            .get();

        if (snapshot.empty) {
            return null;
        }

        const doc = snapshot.docs[0];
        return {
            id: doc.id,
            ...doc.data()
        };
    } catch (error) {
        throw error;
    }
};

// Update attendance
const updateAttendance = async (id, updates) => {
    try {
        updates.updatedAt = new Date();
        await attendanceCollection.doc(id).update(updates);

        return await findAttendanceById(id);
    } catch (error) {
        throw error;
    }
};

// Get attendance by user
const getAttendanceByUser = async (userId) => {
    try {
        const snapshot = await attendanceCollection
            .where('userId', '==', userId)
            .get();

        const records = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Convert timestamps
            if (data.clockInTime && data.clockInTime.toDate) data.clockInTime = data.clockInTime.toDate();
            if (data.clockOutTime && data.clockOutTime.toDate) data.clockOutTime = data.clockOutTime.toDate();
            if (data.createdAt && data.createdAt.toDate) data.createdAt = data.createdAt.toDate();
            if (data.updatedAt && data.updatedAt.toDate) data.updatedAt = data.updatedAt.toDate();

            records.push({
                id: doc.id,
                ...data
            });
        });

        // Sort in memory (descending)
        records.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB - dateA;
        });

        return records;
    } catch (error) {
        throw error;
    }
};

// Get all attendance records
const getAllAttendance = async () => {
    try {
        // Fetch all records without ordering to avoid index requirements
        const snapshot = await attendanceCollection.get();

        const records = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Convert timestamps
            if (data.clockInTime && data.clockInTime.toDate) data.clockInTime = data.clockInTime.toDate();
            if (data.clockOutTime && data.clockOutTime.toDate) data.clockOutTime = data.clockOutTime.toDate();
            if (data.createdAt && data.createdAt.toDate) data.createdAt = data.createdAt.toDate();
            if (data.updatedAt && data.updatedAt.toDate) data.updatedAt = data.updatedAt.toDate();

            records.push({
                id: doc.id,
                ...data
            });
        });

        // Sort in memory (descending)
        records.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB - dateA;
        });

        return records;
    } catch (error) {
        throw error;
    }
};

// Get attendance statistics
const getAttendanceStats = async (userId = null) => {
    try {
        let query = attendanceCollection;

        if (userId) {
            query = query.where('userId', '==', userId);
        }

        const snapshot = await query.get();

        const records = [];
        snapshot.forEach(doc => {
            records.push(doc.data());
        });

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const stats = {
            total: records.length,
            present: records.filter(a => a.status === 'Present').length,
            thisMonth: records.filter(a => {
                const clockInDate = a.clockInTime.toDate ? a.clockInTime.toDate() : new Date(a.clockInTime);
                return clockInDate.getMonth() === currentMonth &&
                    clockInDate.getFullYear() === currentYear;
            }).length
        };

        return stats;
    } catch (error) {
        throw error;
    }
};

// Delete attendance record
const deleteAttendance = async (id) => {
    try {
        await attendanceCollection.doc(id).delete();
        return true;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createAttendance,
    findAttendanceById,
    findActiveSession,
    updateAttendance,
    getAttendanceByUser,
    getAllAttendance,
    getAttendanceStats,
    deleteAttendance
};
