const { firestore } = require('./src/config/firestore');

const listUsers = async () => {
    try {
        console.log('📋 Listing All Users in Firestore:');
        console.log('-----------------------------------');
        const snapshot = await firestore.collection('users').get();

        if (snapshot.empty) {
            console.log('No users found.');
        } else {
            snapshot.forEach(doc => {
                const data = doc.data();
                console.log(`👤 Name: ${data.name}`);
                console.log(`   Username: ${data.username}`);
                console.log(`   Role: ${data.role}`);
                console.log(`   EmployeeID: ${data.employeeId}`);
                console.log('-----------------------------------');
            });
        }
        process.exit(0);
    } catch (error) {
        console.error('Error listing users:', error);
        process.exit(1);
    }
};

listUsers();
