const { firestore } = require('../config/firestore');

const requestsCollection = firestore.collection('requests');

/**
 * Request Service - Handles all Firestore operations for leave/permission requests
 */

// Create request
const createRequest = async (data) => {
    try {
        const timestamp = new Date();
        const requestDoc = {
            ...data,
            status: data.status || 'Pending',
            createdAt: timestamp,
            updatedAt: timestamp
        };

        const docRef = await requestsCollection.add(requestDoc);

        return {
            id: docRef.id,
            _id: docRef.id,
            ...requestDoc
        };
    } catch (error) {
        throw error;
    }
};

// Find request by ID
const findRequestById = async (id) => {
    try {
        const doc = await requestsCollection.doc(id).get();

        if (!doc.exists) {
            return null;
        }

        const data = doc.data();
        if (data.createdAt && data.createdAt.toDate) data.createdAt = data.createdAt.toDate();
        if (data.updatedAt && data.updatedAt.toDate) data.updatedAt = data.updatedAt.toDate();

        return {
            id: doc.id,
            _id: doc.id,
            ...data
        };
    } catch (error) {
        throw error;
    }
};

// Get requests by user
const getRequestsByUser = async (userId) => {
    try {
        const snapshot = await requestsCollection
            .where('userId', '==', userId)
            .get();

        const requests = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Convert timestamps
            if (data.createdAt && data.createdAt.toDate) data.createdAt = data.createdAt.toDate();
            if (data.updatedAt && data.updatedAt.toDate) data.updatedAt = data.updatedAt.toDate();

            requests.push({
                id: doc.id,
                _id: doc.id, // Frontend compatibility
                ...data
            });
        });

        // Sort in memory (descending)
        requests.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB - dateA;
        });

        return requests;
    } catch (error) {
        throw error;
    }
};

// Get all requests
const getAllRequests = async () => {
    try {
        // Fetch all requests without ordering to avoid index requirements
        const snapshot = await requestsCollection.get();

        const requests = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Convert timestamps
            if (data.createdAt && data.createdAt.toDate) data.createdAt = data.createdAt.toDate();
            if (data.updatedAt && data.updatedAt.toDate) data.updatedAt = data.updatedAt.toDate();

            requests.push({
                id: doc.id,
                _id: doc.id, // Frontend compatibility
                ...data
            });
        });

        // Sort in memory (descending)
        requests.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB - dateA;
        });

        return requests;
    } catch (error) {
        throw error;
    }
};

// Update request status
const updateRequestStatus = async (id, status) => {
    try {
        const updates = {
            status,
            updatedAt: new Date()
        };

        await requestsCollection.doc(id).update(updates);

        return await findRequestById(id);
    } catch (error) {
        throw error;
    }
};

// Update request
const updateRequest = async (id, updates) => {
    try {
        updates.updatedAt = new Date();
        await requestsCollection.doc(id).update(updates);

        return await findRequestById(id);
    } catch (error) {
        throw error;
    }
};

// Delete request
const deleteRequest = async (id) => {
    try {
        await requestsCollection.doc(id).delete();
        return true;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createRequest,
    findRequestById,
    getRequestsByUser,
    getAllRequests,
    updateRequestStatus,
    updateRequest,
    deleteRequest
};
