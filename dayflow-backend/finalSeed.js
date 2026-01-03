const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Profile = require('./models/Profile');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Payroll = require('./models/Payroll');

dotenv.config();

const NAMES = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Reyansh', 'Diya', 'Ananya', 'Aadhya', 'Saanvi', 'Kiara'];
const LAST_NAMES = ['Patel', 'Sharma', 'Singh', 'Kumar', 'Das', 'Gupta', 'Verma', 'Mehta', 'Reddy', 'Nair'];

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        console.log('Profile Schema userId:', Profile.schema.path('userId').instance);
        console.log('Profile Schema options:', Profile.schema.path('userId').options);

        // Cleanup
        await User.deleteMany({ role: 'EMPLOYEE' });
        await Profile.deleteMany({});
        await Attendance.deleteMany({});
        await Leave.deleteMany({});
        await Payroll.deleteMany({});

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        for (let i = 0; i < 10; i++) {
            const firstName = NAMES[i];
            const lastName = LAST_NAMES[i];
            const userId = `EMP_IND_${1000 + i}`;

            // User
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
            // Override pre-save hash if needed or just let it hash again? 
            // If we pass hashed, and pre-save hashes again, double hash.
            // Better to pass plain and let pre-save hash.
            user.password = 'password123';
            await user.save();
            console.log(`User ${userId} created.`);

            // Profile
            const profile = new Profile({
                userId: userId,
                bio: 'Passionate Employee',
                skills: ['Java', 'React'],
                education: [{ degree: 'B.Tech', institution: 'IIT', year: 2020 }],
                socialLinks: { linkedin: `linkedin.com/in/${firstName}` }
            });
            await profile.save();
            console.log(`Profile ${userId} created.`);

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
                status: 'PROCESSED'
            }).save();
        }

        console.log('SEED COMPLETE');
    } catch (e) {
        console.error('SEED FAILED', e);
        if (e.errors) console.error(JSON.stringify(e.errors, null, 2));
    } finally {
        mongoose.disconnect();
    }
};

seed();
