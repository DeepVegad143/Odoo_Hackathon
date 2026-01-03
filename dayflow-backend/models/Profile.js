const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true
    },
    bio: {
        type: String,
        default: ''
    },
    skills: [{
        type: String
    }],
    certifications: [{
        name: String,
        date: Date,
        issuer: String
    }],
    education: [{
        degree: String,
        institution: String,
        year: Number
    }],
    secondaryEmail: {
        type: String
    },
    emergencyContact: {
        name: String,
        relationship: String,
        phone: String
    },
    socialLinks: {
        linkedin: String,
        twitter: String,
        github: String
    },
    customFields: [{
        fieldName: String,
        fieldValue: String
    }],
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Profile', profileSchema);
