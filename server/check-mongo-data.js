const mongoose = require('mongoose');

const checkMongo = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/stellar-attendance');
        console.log('✅ Connected to MongoDB');

        // Define temporary schemas to read data (generic)
        const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
        const Attendance = mongoose.model('Attendance', new mongoose.Schema({}, { strict: false }));
        const Request = mongoose.model('Request', new mongoose.Schema({}, { strict: false }));

        const userCount = await User.countDocuments();
        const attCount = await Attendance.countDocuments();
        const reqCount = await Request.countDocuments();

        console.log(`Found ${userCount} Users`);
        console.log(`Found ${attCount} Attendance Records`);
        console.log(`Found ${reqCount} Requests`);

        process.exit(0);
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);
        process.exit(1);
    }
};

checkMongo();
