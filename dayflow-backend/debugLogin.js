const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const { generateToken } = require('./utils/jwtUtils');

dotenv.config();

const debugLogin = async () => {
    try {
        console.log('1. Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('   Connected.');

        const userId = 'HR_ADMIN_NEW';
        const password = 'hrPass123!';

        console.log(`2. Finding user: ${userId}`);
        const user = await User.findOne({ userId: userId });

        if (!user) {
            console.error('   User NOT found!');
            process.exit(1);
        }
        console.log('   User found:', user.email);
        console.log('   Hashed Password in DB:', user.password);

        console.log('3. Comparing password...');
        const isMatch = await user.comparePassword(password);
        console.log(`   Password Match: ${isMatch}`);

        if (!isMatch) {
            console.error('   Password mismatch!');
            process.exit(1);
        }

        console.log('4. Generating Token...');
        const token = generateToken(user);
        console.log('   Token generated:', token ? token.substring(0, 20) + '...' : 'NULL');

        console.log('5. Success!');

    } catch (error) {
        console.error('ERROR OCCURRED:', error);
        console.error(error.stack);
    } finally {
        await mongoose.disconnect();
    }
};

debugLogin();
