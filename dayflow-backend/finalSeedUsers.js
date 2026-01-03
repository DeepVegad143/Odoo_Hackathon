const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Attendance = require('./models/Attendance');
const Payroll = require('./models/Payroll');
const Leave = require('./models/Leave');

dotenv.config();

const NAMES = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Reyansh', 'Diya', 'Ananya', 'Aadhya', 'Saanvi', 'Kiara'];
const LAST_NAMES = ['Patel', 'Sharma', 'Singh', 'Kumar', 'Das', 'Gupta', 'Verma', 'Mehta', 'Reddy', 'Nair'];

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        await User.deleteMany({ role: 'EMPLOYEE' });
        await Attendance.deleteMany({});
        await Payroll.deleteMany({});
        await Leave.deleteMany({});

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        for (let i = 0; i < 10; i++) {
            const firstName = NAMES[i];
            const lastName = LAST_NAMES[i];
            const userId = `EMP_IND_${1000 + i}`;

            const user = new User({
                userId: userId,
                password: hashedPassword,
                firstName: firstName,
                lastName: lastName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@dayflow.in`,
                role: 'EMPLOYEE',
                status: 'ACTIVE',
                yearOfJoining: 2024,
                address: 'Bangalore, India',
                phone: '9876543210'
            });
            user.password = 'password123';
            await user.save();
            console.log(`User ${userId} created.`);

            // Attendance (Simple)
            await new Attendance({
                userId: userId,
                date: new Date(),
                status: 'PRESENT',
                workHours: 8
            }).save();

            // Payroll
            await new Payroll({
                userId: userId,
                month: 'June',
                year: 2024,
                basicSalary: 60000,
                allowances: 10000,
                deductions: 5000,
                netSalary: 65000,
                status: 'PAID'
            }).save();
        }

        // Create HR User
        const hrId = 'HR_ADMIN_NEW';
        const hrExists = await User.findOne({ userId: hrId });
        if (!hrExists) {
            const hrUser = new User({
                userId: hrId,
                password: hashedPassword, // Uses same hash for now, but we set plain below if needed? No, hash is 'password123'
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin.hr@dayflow.in',
                role: 'HR',
                status: 'ACTIVE'
            });
            // Override with specific HR password if we want different, 
            // but let's use the hashed 'password123' for simplicity OR re-hash 'hrPass123!'
            // Let's use 'hrPass123!'
            hrUser.password = 'hrPass123!';
            await hrUser.save();
            console.log(`HR User ${hrId} created.`);
        } else {
            console.log(`HR User ${hrId} already exists.`);
        }

    } catch (e) {
        console.error('FAIL USERS', e);
    } finally {
        mongoose.disconnect();
    }
};

seedUsers();
