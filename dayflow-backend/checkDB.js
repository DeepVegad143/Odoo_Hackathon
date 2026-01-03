const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Payroll = require('./models/Payroll');

dotenv.config();

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB.');

        const users = await User.countDocuments();
        const attendance = await Attendance.countDocuments();
        const leaves = await Leave.countDocuments();
        const payrolls = await Payroll.countDocuments();

        console.log({
            users,
            attendance,
            leaves,
            payrolls
        });

        const latestLeaves = await Leave.find().limit(5);
        console.log('Latest Leaves:', latestLeaves);

    } catch (e) {
        console.error('Check failed', e);
    } finally {
        mongoose.disconnect();
    }
};

checkDB();
