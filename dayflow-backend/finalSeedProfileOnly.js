const mongoose = require('mongoose');
const Profile = require('./models/Profile');
require('dotenv').config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        console.log('Schema:', Profile.schema.path('userId').instance);

        await Profile.deleteMany({});

        for (let i = 0; i < 10; i++) {
            const userId = `EMP_IND_${1000 + i}`;
            const profile = new Profile({
                userId: userId,
                bio: 'Bio',
                skills: ['Java'],
                education: [],
                socialLinks: { linkedin: 'url' }
            });
            await profile.save();
            console.log(`Profile ${userId} created.`);
        }
    } catch (e) {
        console.error('FAIL', e);
    } finally {
        mongoose.disconnect();
    }
};

seed();
