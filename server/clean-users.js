const { firestore } = require('./src/config/firestore');

const cleanUsers = async () => {
    try {
        console.log('🧹 Cleaning Users Collection...');
        const snapshot = await firestore.collection('users').get();

        if (snapshot.empty) {
            console.log('No users to delete.');
        } else {
            const batch = firestore.batch();
            snapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
            });
            await batch.commit();
            console.log(`Deleted ${snapshot.size} users.`);
        }
        process.exit(0);
    } catch (error) {
        console.error('Error cleaning users:', error);
        process.exit(1);
    }
};

cleanUsers();
