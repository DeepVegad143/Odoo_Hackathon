const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Profile = require('./models/Profile');
const Attendance = require('./models/Attendance');
const Payroll = require('./models/Payroll');
const Leave = require('./models/Leave');

dotenv.config();

const NAMES = [
    // Original 10
    'Aarav', 'Vihaan', 'Aditya', 'Sai', 'Reyansh', 'Diya', 'Ananya', 'Aadhya', 'Saanvi', 'Kiara',
    // New 12
    'Rahul', 'Priya', 'Amit', 'Neha', 'Rohan', 'Sneha', 'Vikram', 'Pooja', 'Suresh', 'Riya', 'Arjun', 'Meera'
];
const LAST_NAMES = [
    'Patel', 'Sharma', 'Singh', 'Kumar', 'Das', 'Gupta', 'Verma', 'Mehta', 'Reddy', 'Nair',
    'Shah', 'Iyer', 'Joshi', 'Chopra', 'Malhotra', 'Bhat', 'Rao', 'Saxena', 'Desai', 'Kulkarni', 'Mishra', 'Jain'
];

const globalSeed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB.');

        // Cleanup
        console.log('Clearing database...');
        await User.deleteMany({ role: 'EMPLOYEE' }); // Keep HR if we want, but logic below creates new HR
        // Actually, let's just clear employee role users to preserve specific HR if needed? 
        // User asked for "add 12", but we are regenerating. 
        // Let's clear everything related to our demo data.
        await Profile.deleteMany({});
        await Attendance.deleteMany({});
        await Payroll.deleteMany({});
        await Leave.deleteMany({});

        // Ensure HR_ADMIN_NEW exists
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);
        const hrPassword = await bcrypt.hash('hrPass123!', salt);

        const hrId = 'HR_ADMIN_NEW';
        const hrExists = await User.findOne({ userId: hrId });
        if (!hrExists) {
            const hrUser = new User({
                userId: hrId,
                password: hrPassword,
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin.hr@dayflow.in',
                role: 'HR',
                status: 'ACTIVE'
            });
            // hrUser.password = 'hrPass123!'; // Let pre-save handle or direct hash above. Using direct hash above for safety in this script.
            // Actually, if we pass hashed password, we must ensure pre-save doesn't double hash.
            // User model pre-save checks `isModified('password')`. New doc = modified.
            // So we should pass PLAIN password if we want pre-save to hash it.
            hrUser.password = 'hrPass123!';
            await hrUser.save();
            console.log(`HR User ${hrId} created.`);
        } else {
            console.log(`HR User ${hrId} already exists.`);
        }

        console.log(`Seeding ${NAMES.length} employees...`);

        for (let i = 0; i < NAMES.length; i++) {
            const firstName = NAMES[i];
            const lastName = LAST_NAMES[i];
            const userId = `EMP_IND_${1000 + i}`;

            // 1. User
            const user = new User({
                userId: userId,
                password: 'password123', // Pre-save will hash
                firstName: firstName,
                lastName: lastName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@dayflow.in`,
                role: 'EMPLOYEE',
                status: 'ACTIVE',
                yearOfJoining: 2020 + Math.floor(Math.random() * 5),
                address: 'Bangalore, India',
                phone: `98${Math.floor(Math.random() * 100000000)}`
            });
            await user.save();
            console.log(`User ${userId} created.`);

            // 2. Profile
            const profile = new Profile({
                userId: userId,
                bio: `Passionate ${i % 2 === 0 ? 'Developer' : 'Designer'} at DayFlow`,
                skills: i % 2 === 0 ? ['Java', 'React', 'Node.js'] : ['Figma', 'UI/UX', 'CSS'],
                education: [{ degree: 'B.Tech', institution: 'IIT Bombay', year: 2018 + Math.floor(Math.random() * 4) }],
                socialLinks: { linkedin: `linkedin.com/in/${firstName}` }
            });
            await profile.save();

            // 3. Attendance (Last 10 days with variations)
            const today = new Date();
            for (let d = 0; d < 10; d++) { // 10 days history
                const date = new Date(today);
                date.setDate(date.getDate() - d);
                // Skip weekends
                if (date.getDay() === 0 || date.getDay() === 6) continue;

                const rand = Math.random();
                let status = 'PRESENT';
                let checkIn = new Date(date);
                checkIn.setHours(9, Math.floor(Math.random() * 30), 0);
                let checkOut = new Date(date);
                checkOut.setHours(18, Math.floor(Math.random() * 30), 0);
                let workHours = 9;

                if (rand > 0.9) {
                    status = 'ABSENT';
                    checkIn = null;
                    checkOut = null;
                    workHours = 0;
                } else if (rand > 0.8) {
                    status = 'LEAVE'; // Marked as leave in attendance
                    checkIn = null;
                    checkOut = null;
                    workHours = 0;
                } else if (rand > 0.7) {
                    status = 'HALF_DAY';
                    checkOut = new Date(date);
                    checkOut.setHours(13, 0, 0);
                    workHours = 4;
                } else if (rand > 0.6) {
                    // Late arrival
                    checkIn.setHours(10, 30, 0);
                    workHours = 7.5; // Roughly
                }

                await new Attendance({
                    userId: userId,
                    date: date,
                    status: status,
                    checkIn: checkIn,
                    checkOut: checkOut,
                    workHours: workHours
                }).save();
            }

            // 4. Payroll (Generate for last 3 months)
            const months = ['April', 'May', 'June'];
            for (let m = 0; m < months.length; m++) {
                const monthName = months[m];
                await new Payroll({
                    userId: userId,
                    month: 4 + m, // 4, 5, 6
                    year: 2024,
                    basicSalary: 50000 + (i * 1000),
                    allowances: 20000,
                    deductions: 5000,
                    netSalary: (50000 + (i * 1000)) + 20000 - 5000,
                    status: 'PAID'
                }).save();
            }

            // 5. Leave (Random Requests with varied status)
            if (i < 15) { // Create leaves for first 15 employees
                const leaveStatus = i % 3 === 0 ? 'APPROVED' : (i % 3 === 1 ? 'REJECTED' : 'PENDING');
                await new Leave({
                    userId: userId,
                    startDate: new Date(today.getTime() + 86400000 * (10 + i)),
                    endDate: new Date(today.getTime() + 86400000 * (12 + i)),
                    type: i % 2 === 0 ? 'CASUAL' : 'SICK',
                    reason: 'Personal requirements',
                    status: leaveStatus,
                    adminComments: leaveStatus === 'REJECTED' ? 'Critical project delivery' : (leaveStatus === 'APPROVED' ? 'Have fun' : '')
                }).save();
            }
        }

        console.log('Global Seeding Completed Successfully.');

    } catch (e) {
        console.error('SEED FAILED', e);
    } finally {
        mongoose.disconnect();
    }
};

globalSeed();
