require('dotenv').config();
const { firestore } = require('./config/firestore');
const userService = require('./services/userService');

const seedDatabase = async () => {
    try {
        console.log('🌱 Starting Firestore seed...');

        // Verify Firestore connection
        try {
            await firestore.listCollections();
            console.log('✅ Firestore connected.');
        } catch (e) {
            console.error('❌ Firestore connection failed or database not initialized.');
            console.error('Error:', e.message);
            console.log('\n⚠️  IMPORTANT: YOU MUST ENABLE FIRESTORE IN THE FIREBASE CONSOLE FIRST!');
            console.log('1. Go to https://console.firebase.google.com/project/stellar-attendance-19d44/firestore');
            console.log('2. Click "Create Database"');
            console.log('3. Select "Production Mode" and a location.');
            process.exit(1);
        }

        // --- Create Admin ---
        const userChecks = await userService.findUserByUsername('admin');
        if (!userChecks) {
            await userService.createUser({
                employeeId: 'ADM001',
                username: 'admin',
                password: 'admin',
                name: 'Admin User',
                email: 'admin@stellar.com',
                role: 'admin',
                batch: 'N/A'
            });
            console.log('✅ Admin user created: admin / admin');
        } else {
            console.log('ℹ️  Admin user already exists. Updating password to ensure access...');
            await userService.updateUser(userChecks.id, { password: 'admin' });
            console.log('✅ Admin password reset to: admin');
        }

        // --- Create Employee ---
        const empCheck = await userService.findUserByUsername('rahul');
        if (!empCheck) {
            await userService.createUser({
                employeeId: 'EMP001',
                username: 'rahul',
                password: 'password',
                name: 'Rahul Student',
                email: 'rahul@stellar.com',
                role: 'employee',
                batch: 'Batch A'
            });
            console.log('✅ Employee user created: rahul / password');
        } else {
            console.log('ℹ️  Employee user already exists. Updating password to ensure access...');
            // Force update password
            await userService.updateUser(empCheck.id, { password: 'password' });
            console.log('✅ Employee password reset to: password');
        }

        console.log('🎉 Database seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
        process.exit(1);
    }
};

seedDatabase();
