const { firestore } = require('../config/firestore');

const noticesCollection = firestore.collection('notices');

/**
 * Notice Service - Handles all Firestore operations for notices
 */

// Create notice
const createNotice = async (data) => {
    try {
        const timestamp = new Date();
        const noticeDoc = {
            ...data,
            createdAt: timestamp,
            updatedAt: timestamp
        };

        const docRef = await noticesCollection.add(noticeDoc);

        return {
            id: docRef.id,
            ...noticeDoc
        };
    } catch (error) {
        throw error;
    }
};

// Find notice by ID
const findNoticeById = async (id) => {
    try {
        const doc = await noticesCollection.doc(id).get();

        if (!doc.exists) {
            return null;
        }

        return {
            id: doc.id,
            ...doc.data()
        };
    } catch (error) {
        throw error;
    }
};

// Get all notices
const getAllNotices = async () => {
    try {
        const snapshot = await noticesCollection.get();

        const notices = [];
        snapshot.forEach(doc => {
            notices.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Sort in memory (descending)
        notices.sort((a, b) => {
            const dateA = a.createdAt && a.createdAt.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
            const dateB = b.createdAt && b.createdAt.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
            return dateB - dateA;
        });

        return notices;
    } catch (error) {
        throw error;
    }
};

// Update notice
const updateNotice = async (id, updates) => {
    try {
        updates.updatedAt = new Date();
        await noticesCollection.doc(id).update(updates);

        return await findNoticeById(id);
    } catch (error) {
        throw error;
    }
};

// Delete notice
const deleteNotice = async (id) => {
    try {
        await noticesCollection.doc(id).delete();
        return true;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createNotice,
    findNoticeById,
    getAllNotices,
    updateNotice,
    deleteNotice
};
