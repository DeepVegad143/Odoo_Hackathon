const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Profile = require('./models/Profile');

dotenv.config();

const NAMES = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Reyansh', 'Diya', 'Ananya', 'Aadhya', 'Saanvi', 'Kiara'];

const seedProfiles = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        await Profile.deleteMany({});

        for (let i = 0; i < 10; i++) {
            const userId = `EMP_IND_${1000 + i}`;
            const firstName = NAMES[i];

            const profile = new Profile({
                userId: userId,
                bio: 'Passionate Employee',
                skills: ['Java', 'React'],
                education: [{ degree: 'B.Tech', institution: 'IIT Bombay', year: 2020 }],
                socialLinks: { linkedin: `linkedin.com/in/${firstName}` }
            });
            await profile.save();
            console.log(`Profile ${userId} created.`);
        }
    } catch (e) {
        console.error('FAIL PROFILES', e);
    } finally {
        mongoose.disconnect();
    }
};

seedProfiles();
