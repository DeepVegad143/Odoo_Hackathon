const mongoose = require('mongoose');
const Profile = require('./models/Profile');
require('dotenv').config();

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected');

        await Profile.deleteMany({});

        console.log('Creating Profile...');
        const p = new Profile({
            userId: 'TEST_USER_001',
            bio: 'Bio',
            skills: ['Skill'],
            education: [{ degree: 'B.Tech', institution: 'IIT', year: 2019 }],
            socialLinks: { linkedin: 'link' }
        });

        await p.save();
        console.log('Success');

    } catch (e) {
        console.error('FAIL');
        console.log('Error Message:', e.message);
        if (e.errors) {
            console.log('Validation Errors:', JSON.stringify(e.errors, null, 2));
        }
    } finally {
        mongoose.disconnect();
    }
}
run();
