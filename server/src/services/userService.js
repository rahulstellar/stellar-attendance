const bcrypt = require('bcryptjs');
const { firestore } = require('../config/firestore');

const usersCollection = firestore.collection('users');

/**
 * User Service - Handles all Firestore operations for users
 */

// Create a new user
const createUser = async (userData) => {
    try {
        // Hash password before saving
        if (userData.password) {
            const salt = await bcrypt.genSalt(10);
            userData.password = await bcrypt.hash(userData.password, salt);
        }

        // Normalize email
        if (userData.email) {
            userData.email = userData.email.toLowerCase();
        }

        // Check for unique constraints
        const existingUsername = await usersCollection.where('username', '==', userData.username).get();
        if (!existingUsername.empty) {
            throw new Error('Username already exists');
        }

        const existingEmail = await usersCollection.where('email', '==', userData.email).get();
        if (!existingEmail.empty) {
            throw new Error('Email already exists');
        }

        if (userData.employeeId) {
            const existingEmployeeId = await usersCollection.where('employeeId', '==', userData.employeeId).get();
            if (!existingEmployeeId.empty) {
                throw new Error('Employee ID already exists');
            }
        }

        // Add timestamps
        const timestamp = new Date();
        const userDoc = {
            ...userData,
            createdAt: timestamp,
            updatedAt: timestamp
        };

        const docRef = await usersCollection.add(userDoc);

        return {
            id: docRef.id,
            ...userDoc
        };
    } catch (error) {
        throw error;
    }
};

// Find user by ID
const findUserById = async (id) => {
    try {
        const doc = await usersCollection.doc(id).get();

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

// Find user by username and role
const findUserByUsername = async (username, role = null) => {
    try {
        // Query ONLY by username first to avoid composite index requirement
        const snapshot = await usersCollection.where('username', '==', username).get();

        if (snapshot.empty) {
            return null;
        }

        const doc = snapshot.docs[0];
        const userData = {
            id: doc.id,
            ...doc.data()
        };

        // Filter by role in memory if provided
        if (role && userData.role !== role) {
            return null;
        }

        return userData;
    } catch (error) {
        throw error;
    }
};

// Find user by email
const findUserByEmail = async (email) => {
    try {
        const snapshot = await usersCollection
            .where('email', '==', email.toLowerCase())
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

// Update user
const updateUser = async (id, updates) => {
    try {
        console.log(`Updating user ${id}. Fields:`, Object.keys(updates));

        // Check if new username is already taken by ANOTHER user
        if (updates.username) {
            const existingUser = await findUserByUsername(updates.username);
            if (existingUser && existingUser.id !== id) {
                throw new Error('Username already exists');
            }
        }

        // Check if new email is already taken by ANOTHER user
        if (updates.email) {
            const emailLower = updates.email.toLowerCase();
            const snapshot = await usersCollection.where('email', '==', emailLower).get();
            if (!snapshot.empty) {
                const existingDoc = snapshot.docs[0];
                if (existingDoc.id !== id) {
                    throw new Error('Email already exists');
                }
            }
            updates.email = emailLower;
        }

        // Hash password if being updated
        if (updates.password) {
            console.log('Hashing new password...');
            const salt = await bcrypt.genSalt(10);
            updates.password = await bcrypt.hash(updates.password, salt);
        }

        // Add updated timestamp
        updates.updatedAt = new Date();

        await usersCollection.doc(id).update(updates);
        console.log(`User ${id} updated successfully.`);

        return await findUserById(id);
    } catch (error) {
        throw error;
    }
};

// Delete user
const deleteUser = async (id) => {
    try {
        await usersCollection.doc(id).delete();
        return true;
    } catch (error) {
        throw error;
    }
};

// Get all users
const getAllUsers = async (role = null) => {
    try {
        let query = usersCollection;

        if (role) {
            query = query.where('role', '==', role);
        }

        const snapshot = await query.get();

        const users = [];
        snapshot.forEach(doc => {
            users.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Sort in memory (descending)
        users.sort((a, b) => {
            const dateA = a.createdAt && a.createdAt.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
            const dateB = b.createdAt && b.createdAt.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
            return dateB - dateA;
        });

        return users;
    } catch (error) {
        throw error;
    }
};

// Compare password
const comparePassword = async (enteredPassword, hashedPassword) => {
    return await bcrypt.compare(enteredPassword, hashedPassword);
};

// Find user by OTP
const findUserByOtp = async (email, otp) => {
    try {
        const snapshot = await usersCollection
            .where('email', '==', email.toLowerCase())
            .where('otp', '==', otp)
            .get();

        if (snapshot.empty) {
            return null;
        }

        const doc = snapshot.docs[0];
        const userData = {
            id: doc.id,
            ...doc.data()
        };

        // Check if OTP is expired
        if (userData.otpExpire && new Date(userData.otpExpire.toDate()) < new Date()) {
            return null;
        }

        return userData;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createUser,
    findUserById,
    findUserByUsername,
    findUserByEmail,
    updateUser,
    deleteUser,
    getAllUsers,
    comparePassword,
    findUserByOtp
};
