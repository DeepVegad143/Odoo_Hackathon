const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const listEmployees = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const employees = await User.find({ role: 'EMPLOYEE' }).limit(5);

        console.log('\n--- NEW INDIAN EMPLOYEES (Sample 5) ---');
        console.log('| User ID | Name | Email | Password |');
        console.log('|---|---|---|---|');
        employees.forEach(emp => {
            console.log(`| ${emp.userId} | ${emp.firstName} ${emp.lastName} | ${emp.email} | password123 |`);
        });
        console.log('----------------------------------------\n');

        mongoose.disconnect();
    } catch (error) {
        console.error(error);
    }
};

listEmployees();
