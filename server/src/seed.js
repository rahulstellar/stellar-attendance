require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/database');

const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing users
        await User.deleteMany({});

        // Create admin user
        const admin = await User.create({
            employeeId: 'ADM001',
            username: 'admin',
            password: 'admin',
            name: 'Admin User',
            email: 'admin@stellar.com',
            role: 'admin',
            batch: 'N/A'
        });

        // Create sample employee
        const employee = await User.create({
            employeeId: 'EMP001',
            username: 'employee',
            password: 'password',
            name: 'John Doe',
            email: 'john@stellar.com',
            role: 'employee',
            batch: 'Batch A'
        });

        console.log('✅ Database seeded successfully!');
        console.log('Admin:', { username: 'admin', password: 'admin' });
        console.log('Employee:', { username: 'employee', password: 'password' });

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
