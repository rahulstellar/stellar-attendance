const { firestore } = require('./src/config/firestore');
const userService = require('./src/services/userService');

const debugUser = async () => {
    try {
        console.log('🔍 Debugging User: rahul');

        // 1. Direct Collection Query
        const snapshot = await firestore.collection('users').where('username', '==', 'rahul').get();
        if (snapshot.empty) {
            console.log('❌ User "rahul" NOT FOUND in "users" collection directly.');
        } else {
            snapshot.forEach(doc => {
                console.log('✅ Found User Document:', doc.id);
                console.log('Data:', doc.data());
            });
        }

        // 2. Service Query (simulating login)
        console.log('\n🔍 Testing Service finding "rahul" with role "employee"...');
        const user = await userService.findUserByUsername('rahul', 'employee');
        if (user) {
            console.log('✅ Service Found User:', user.username, '| Role:', user.role);

            // 3. Password Check
            console.log('🔑 Verification Password: "password"');
            const isMatch = await userService.comparePassword('password', user.password);
            console.log(`Password Match Result: ${isMatch}`);
        } else {
            console.log('❌ Service could NOT find user "rahul" with role "employee".');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

debugUser();
