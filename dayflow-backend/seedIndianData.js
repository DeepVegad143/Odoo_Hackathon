const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Profile = require('./models/Profile');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Payroll = require('./models/Payroll');

dotenv.config();

const INDIAN_FIRST_NAMES = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Reyansh', 'Diya', 'Ananya', 'Aadhya', 'Saanvi', 'Kiara', 'Rahul', 'Priya', 'Amit', 'Neha', 'Rohan', 'Sneha', 'Vikram', 'Pooja', 'Suresh', 'Riya'];
const INDIAN_LAST_NAMES = ['Patel', 'Sharma', 'Singh', 'Kumar', 'Das', 'Gupta', 'Verma', 'Mehta', 'Reddy', 'Nair', 'Shah', 'Iyer', 'Joshi', 'Chopra', 'Malhotra', 'Bhat', 'Rao', 'Saxena', 'Desai', 'Kulkarni'];
const JOB_TITLES = ['Software Engineer', 'Product Manager', 'HR Executive', 'Marketing Specialist', 'Data Analyst', 'UI/UX Designer', 'Sales Manager'];
const DEPARTMENTS = ['Engineering', 'Product', 'HR', 'Marketing', 'Data Science', 'Design', 'Sales'];

function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data (Optional: comment out if you want to keep existing)
        console.log('Clearing existing data...');
        await User.deleteMany({ role: 'EMPLOYEE' });
        await Profile.deleteMany({});
        await Attendance.deleteMany({});
        await Leave.deleteMany({});
        await Payroll.deleteMany({});

        const employees = [];
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        console.log('Generating 10 Indian Employees...');
        for (let i = 0; i < 10; i++) {
            const firstName = getRandomItem(INDIAN_FIRST_NAMES);
            const lastName = getRandomItem(INDIAN_LAST_NAMES);
            const userId = `EMP_IND_${1000 + i}`;

            const user = new User({
                userId: userId,
                password: hashedPassword, // Direct assignment since we want specific hash, model hook handles if plain
                firstName: firstName,
                lastName: lastName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@dayflow.in`,
                role: 'EMPLOYEE',
                status: 'ACTIVE',
                yearOfJoining: 2020 + Math.floor(Math.random() * 5),
                address: `${Math.floor(Math.random() * 100)}, MG Road, Bangalore`,
                phone: `98${Math.floor(Math.random() * 100000000)}`,
                // jobDetails assumed to be part of User schema or we add custom fields if schema supports
            });

            // Bypass pre-save hook hash if we already hashed, or just save plain if hook handles it.
            // Model hook checks isModified('password'). 
            // Let's rely on regular save with a known plain password for simplicity in seeding logic if hook is robust.
            // Re-setting password to plain to let hook do work.
            user.password = 'password123';

            try {
                const savedUser = await user.save();
                employees.push(savedUser);
            } catch (err) {
                console.error('FAILED TO SAVE USER:', err.message);
                throw err;
            }

            // Create Profile
            try {
                const profile = new Profile({
                    userId: userId,
                    bio: `Passionate ${getRandomItem(JOB_TITLES)} with experience in the industry.`,
                    skills: ['Communication', 'Teamwork', 'Problem Solving'],
                    education: [{ degree: 'B.Tech', institution: 'IIT Bombay', year: 2019 }],
                    socialLinks: { linkedin: `linkedin.com/in/${firstName}${lastName}` }
                });
                await profile.save();
            } catch (err) {
                console.error('FAILED TO SAVE PROFILE');
                if (err.errors) {
                    Object.keys(err.errors).forEach(key => {
                        console.error(`Field: ${key}, Error: ${err.errors[key].message}, Kind: ${err.errors[key].kind}`);
                    });
                } else {
                    console.error(err.message);
                }
                // Continue loop or exit? Exit to see error.
                process.exit(1);
            }

            // Create Attendance (Last 7 days)
            const today = new Date();
            for (let d = 0; d < 7; d++) {
                const date = new Date(today);
                date.setDate(date.getDate() - d);
                // Skip weekends
                if (date.getDay() === 0 || date.getDay() === 6) continue;

                const status = Math.random() > 0.1 ? 'PRESENT' : (Math.random() > 0.5 ? 'EXCUSED' : 'ABSENT');
                const checkIn = new Date(date);
                checkIn.setHours(9 + Math.random(), Math.random() * 60);
                const checkOut = new Date(date);
                checkOut.setHours(17 + Math.random(), Math.random() * 60);

                if (status === 'PRESENT') {
                    await new Attendance({
                        userId: userId,
                        date: date,
                        status: status,
                        checkIn: checkIn,
                        checkOut: checkOut,
                        workHours: 8
                    }).save();
                } else {
                    await new Attendance({
                        userId: userId,
                        date: date,
                        status: status
                    }).save();
                }
            }

            // Create Payroll (Last Month)
            await new Payroll({
                userId: userId,
                month: 'June',
                year: 2024,
                basicSalary: 50000 + Math.floor(Math.random() * 20000),
                allowances: 10000,
                deductions: 2000,
                netSalary: 58000 + Math.floor(Math.random() * 20000), // Approximate
                status: 'PROCESSED'
            }).save();

            // Create Leaves (Random)
            if (Math.random() > 0.7) {
                await new Leave({
                    userId: userId,
                    startDate: new Date(today.getTime() + 86400000 * 5),
                    endDate: new Date(today.getTime() + 86400000 * 7),
                    type: 'Sick Leave',
                    reason: 'Viral Fever',
                    status: 'PENDING'
                }).save();
            }
        }

        console.log('Data Seeding Completed Successfully! Created 10 Employees with Profile, Attendance, Payroll, and Leaves.');
        mongoose.disconnect();

    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
