const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load env vars
dotenv.config();

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // New Credentials
        const newHR = {
            userId: 'HR_ADMIN_NEW',
            password: 'hrPass123!',
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin.new@dayflow.com',
            role: 'HR',
            status: 'ACTIVE'
        };

        const newEmployee = {
            userId: 'EMP_NEW_001',
            password: 'empPass123!',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.new@dayflow.com',
            role: 'EMPLOYEE',
            status: 'ACTIVE', // Setting to ACTIVE to skip first login change for demo
            jobDetails: {
                department: 'Engineering',
                position: 'Developer',
                dateOfJoining: new Date()
            }
        };

        // Check if they exist
        const existingHR = await User.findOne({ userId: newHR.userId });
        if (existingHR) {
            console.log('HR User already exists, updating...');
            existingHR.password = newHR.password; // Model pre-save will hash this? 
            // Actually, if we update directly, pre-save might not trigger on findOneAndUpdate, but finding and saving triggers it.
            // Let's delete and recreate to be clean and ensure pre-save hook runs for hashing.
            await User.deleteOne({ userId: newHR.userId });
        }

        const existingEmp = await User.findOne({ userId: newEmployee.userId });
        if (existingEmp) {
            await User.deleteOne({ userId: newEmployee.userId });
        }

        // Create Users
        // Note: The User model has a pre-save hook to hash the password. 
        // We pass the plain text password, and saving it will hash it.

        const hrUser = new User(newHR);
        await hrUser.save();
        console.log('HR User created successfully');

        const empUser = new User(newEmployee);
        await empUser.save();
        console.log('Employee User created successfully');

        console.log('\n--- NEW CREDENTIALS ---');
        console.log('HR Role:');
        console.log(`User ID: ${newHR.userId}`);
        console.log(`Password: ${newHR.password}`);
        console.log('-----------------------');
        console.log('Employee Role:');
        console.log(`User ID: ${newEmployee.userId}`);
        console.log(`Password: ${newEmployee.password}`);
        console.log('-----------------------\n');

        mongoose.disconnect();
    } catch (error) {
        console.error('Error seeding users:', error);
        process.exit(1);
    }
};

seedUsers();
