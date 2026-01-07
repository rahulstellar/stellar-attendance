const admin = require('firebase-admin');

let db = null;

const initializeFirestore = () => {
    try {
        // Check if already initialized
        if (db) {
            return db;
        }

        // Initialize Firebase Admin SDK
        // Option 1: Using service account file path
        if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
            const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: process.env.FIREBASE_PROJECT_ID || 'stellar-attendance-19d44'
            });
        }
        // Option 2: Using individual environment variables
        else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: process.env.FIREBASE_PROJECT_ID || 'stellar-attendance-19d44',
                    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    clientEmail: process.env.FIREBASE_CLIENT_EMAIL
                }),
                projectId: process.env.FIREBASE_PROJECT_ID || 'stellar-attendance-19d44'
            });
        }
        // Option 3: Default credentials (for Google Cloud environments)
        else {
            admin.initializeApp({
                projectId: process.env.FIREBASE_PROJECT_ID || 'stellar-attendance-19d44'
            });
        }

        db = admin.firestore();
        console.log('Firestore Connected Successfully');

        return db;
    } catch (error) {
        console.error('Error initializing Firestore:', error.message);
        process.exit(1);
    }
};

// Initialize and export
const firestore = initializeFirestore();

module.exports = { firestore, admin };
