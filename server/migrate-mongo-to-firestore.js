require('dotenv').config();
const mongoose = require('mongoose');
const { firestore: db } = require('./src/config/firestore');

// --- Mongoose Schemas (Simplified for Reading) ---
const userSchema = new mongoose.Schema({}, { strict: false });
const attendanceSchema = new mongoose.Schema({}, { strict: false });
const requestSchema = new mongoose.Schema({}, { strict: false });
const noticeSchema = new mongoose.Schema({}, { strict: false });

const User = mongoose.model('User', userSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);
const Request = mongoose.model('Request', requestSchema);
const Notice = mongoose.model('Notice', noticeSchema);

const migrate = async () => {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/stellar-attendance');
        console.log('✅ Connected to MongoDB.');

        console.log('🔗 Connecting to Firestore...');
        // (Firestore connection is handled by the import, assuming it works as per previous checks)

        // --- 1. Migrate Users ---
        console.log('\n📦 Migrating Users...');
        const users = await User.find({});
        for (const user of users) {
            const userData = user.toObject();
            const userId = userData._id.toString(); // Use Mongo ID as Firestore ID
            delete userData._id; // Remove _id field from data (it's the doc key now)
            delete userData.__v;

            // Ensure dates are strings or timestamps if needed
            if (userData.createdAt) userData.createdAt = userData.createdAt.toISOString();
            if (userData.updatedAt) userData.updatedAt = userData.updatedAt.toISOString();

            await db.collection('users').doc(userId).set(userData);
            console.log(`   Processed User: ${userData.username} (${userId})`);
        }

        // --- 2. Migrate Attendance ---
        console.log('\n📦 Migrating Attendance...');
        const attendances = await Attendance.find({});
        for (const att of attendances) {
            const attData = att.toObject();
            const attId = attData._id.toString();
            delete attData._id;
            delete attData.__v;

            // Fix foreign key if it's an ObjectId
            if (attData.userId && typeof attData.userId !== 'string') {
                attData.userId = attData.userId.toString();
            }

            if (attData.createdAt) attData.createdAt = attData.createdAt.toISOString();
            if (attData.updatedAt) attData.updatedAt = attData.updatedAt.toISOString();
            if (attData.clockInTime && typeof attData.clockInTime === 'object') attData.clockInTime = attData.clockInTime.toISOString();
            if (attData.clockOutTime && typeof attData.clockOutTime === 'object') attData.clockOutTime = attData.clockOutTime.toISOString();

            await db.collection('attendance').doc(attId).set(attData);
            process.stdout.write('.');
        }
        console.log(`\n   Migrated ${attendances.length} attendance records.`);

        // --- 3. Migrate Requests ---
        console.log('\n📦 Migrating Requests...');
        const requests = await Request.find({});
        for (const req of requests) {
            const reqData = req.toObject();
            const reqId = reqData._id.toString();
            delete reqData._id;
            delete reqData.__v;

            if (reqData.userId && typeof reqData.userId !== 'string') {
                reqData.userId = reqData.userId.toString();
            }
            if (reqData.createdAt) reqData.createdAt = reqData.createdAt.toISOString();
            if (reqData.updatedAt) reqData.updatedAt = reqData.updatedAt.toISOString();

            await db.collection('requests').doc(reqId).set(reqData);
            process.stdout.write('.');
        }
        console.log(`\n   Migrated ${requests.length} requests.`);

        // --- 4. Migrate Notices ---
        console.log('\n📦 Migrating Notices...');
        const notices = await Notice.find({});
        for (const not of notices) {
            const notData = not.toObject();
            const notId = notData._id.toString();
            delete notData._id;
            delete notData.__v;

            if (notData.createdBy && typeof notData.createdBy !== 'string') {
                notData.createdBy = notData.createdBy.toString();
            }
            if (notData.createdAt) notData.createdAt = notData.createdAt.toISOString();

            await db.collection('notices').doc(notId).set(notData);
            process.stdout.write('.');
        }
        console.log(`\n   Migrated ${notices.length} notices.`);

        console.log('\n\n🎉 Migration Completed Successfully!');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ Migration Failed:', error);
        process.exit(1);
    }
};

migrate();
