const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Payroll = require('./models/Payroll');

dotenv.config();

const seedDashboard = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB.');

        const today = new Date();
        // Set to start of day in local time for consistent matching
        today.setHours(0, 0, 0, 0);

        const employees = await User.find({ role: 'EMPLOYEE' }).limit(10);
        if (employees.length === 0) {
            console.log('No employees found to seed data for.');
            return;
        }

        // Cleanup existing data for Jan 2026 to avoid unique constraint errors
        console.log('Cleaning up existing data...');
        await Attendance.deleteMany({ date: { $gte: today } });
        await Leave.deleteMany({ userId: { $in: employees.map(e => e.userId) } });
        await Payroll.deleteMany({ year: { $gte: 2025 } });
        console.log('Cleanup complete.');

        console.log(`Setting up data for today: ${today.toDateString()}`);

        // 1. Seed Attendance for today (Jan 3, 2026)
        // Let's mark 5 employees as present today
        for (let i = 0; i < 5; i++) {
            const userId = employees[i].userId;

            // Check if attendance already exists for today
            const existing = await Attendance.findOne({
                userId,
                date: {
                    $gte: today,
                    $lt: new Date(today.getTime() + 86400000)
                }
            });

            if (!existing) {
                const checkIn = new Date(today);
                checkIn.setHours(9, 15 + i, 0);

                await new Attendance({
                    userId,
                    date: today,
                    status: 'PRESENT',
                    checkIn,
                    workHours: 0 // Still working
                }).save();
                console.log(`Attendance seeded for ${userId}`);
            }
        }

        // 2. Seed Pending Leave Requests
        // Let's create 3 pending leaves
        const leaveTypes = ['SICK', 'CASUAL', 'PAID'];
        for (let i = 5; i < 8; i++) {
            const userId = employees[i].userId;

            await new Leave({
                userId,
                startDate: new Date(today.getTime() + 86400000 * 2), // Starts in 2 days
                endDate: new Date(today.getTime() + 86400000 * 4),
                type: leaveTypes[i - 5],
                reason: 'Family function and personal work',
                status: 'PENDING'
            }).save();
            console.log(`Pending leave seeded for ${userId}`);
        }

        // 3. Seed Approved Leaves for TODAY (Jan 3, 2026)
        // Let's mark 2 employees as on leave today
        for (let i = 8; i < 10; i++) {
            const userId = employees[i].userId;

            await new Leave({
                userId,
                startDate: new Date(today.getTime() - 86400000), // Started yesterday
                endDate: new Date(today.getTime() + 86400000), // Ends tomorrow
                type: 'CASUAL',
                reason: 'Traveling to hometown',
                status: 'APPROVED'
            }).save();
            console.log(`Approved leave (today) seeded for ${userId}`);
        }

        // 4. Seed Payrolls for recent months (Dec 2025, Jan 2026)
        console.log('Seeding payrolls for Dec 2025 and Jan 2026...');
        for (const emp of employees) {
            // Dec 2025
            await new Payroll({
                userId: emp.userId,
                month: 12,
                year: 2025,
                basicSalary: 60000,
                allowances: 15000,
                deductions: 5000,
                netSalary: 70000,
                status: 'PAID'
            }).save();

            // Jan 2026
            await new Payroll({
                userId: emp.userId,
                month: 1,
                year: 2026,
                basicSalary: 60000,
                allowances: 15000,
                deductions: 5000,
                netSalary: 70000,
                status: 'PAID'
            }).save();
        }

        // 5. Seed Attendance for last 7 days
        console.log('Seeding last 7 days of attendance...');
        for (let d = 1; d <= 7; d++) {
            const pastDate = new Date(today);
            pastDate.setDate(pastDate.getDate() - d);

            // Skip weekends
            if (pastDate.getDay() === 0 || pastDate.getDay() === 6) continue;

            for (let i = 0; i < 8; i++) { // 8 employees present each past day
                const userId = employees[i].userId;
                const checkIn = new Date(pastDate);
                checkIn.setHours(9, Math.floor(Math.random() * 30), 0);
                const checkOut = new Date(pastDate);
                checkOut.setHours(18, Math.floor(Math.random() * 30), 0);

                await new Attendance({
                    userId,
                    date: pastDate,
                    status: 'PRESENT',
                    checkIn,
                    checkOut,
                    workHours: 9
                }).save();
            }
        }

        console.log('Dashboard & Reports Seeding Completed Successfully.');

    } catch (e) {
        console.error('SEED FAILED', e);
    } finally {
        mongoose.disconnect();
    }
};

seedDashboard();
