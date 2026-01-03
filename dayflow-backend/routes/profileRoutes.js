const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/profile/me
// @desc    Get current user's profile
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        let profile = await Profile.findOne({ userId: req.user.userId }).populate('userId', 'firstName lastName email phone address yearOfJoining role status');

        if (!profile) {
            // Create an empty profile if not exists
            profile = new Profile({ userId: req.user.userId });
            await profile.save();
            profile = await Profile.findOne({ userId: req.user.userId }).populate('userId', 'firstName lastName email phone address yearOfJoining role status');
        }

        res.json({
            success: true,
            profile
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching profile'
        });
    }
});

// @route   PUT /api/profile/me
// @desc    Update current user's profile
// @access  Private
router.put('/me', protect, async (req, res) => {
    const { bio, skills, education, socialLinks, emergencyContact, firstName, lastName, email, phone, address } = req.body;

    // Build profile object
    const profileFields = {};
    if (bio !== undefined) profileFields.bio = bio;
    if (skills !== undefined) profileFields.skills = skills;
    if (education !== undefined) profileFields.education = education;
    if (socialLinks !== undefined) profileFields.socialLinks = socialLinks;
    if (emergencyContact !== undefined) profileFields.emergencyContact = emergencyContact;

    // Build user object
    const userFields = {};
    if (firstName !== undefined) userFields.firstName = firstName;
    if (lastName !== undefined) userFields.lastName = lastName;
    if (email !== undefined) userFields.email = email;
    if (phone !== undefined) userFields.phone = phone;
    if (address !== undefined) userFields.address = address;

    try {
        // Update User fields if any
        if (Object.keys(userFields).length > 0) {
            // Check if email is already taken by another user
            if (email) {
                const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });
                if (existingUser) {
                    return res.status(400).json({ success: false, message: 'Email already in use' });
                }
            }
            userFields.updatedAt = Date.now();
            await User.findByIdAndUpdate(req.user._id, { $set: userFields });
        }

        let profile = await Profile.findOne({ userId: req.user.userId });

        if (profile) {
            // Update
            profile = await Profile.findOneAndUpdate(
                { userId: req.user.userId },
                { $set: profileFields, updatedAt: Date.now() },
                { new: true }
            ).populate('userId', 'firstName lastName email phone address yearOfJoining role status');
            return res.json({ success: true, profile });
        }

        // Create
        profile = new Profile({
            userId: req.user.userId,
            ...profileFields
        });
        await profile.save();
        profile = await Profile.findOne({ userId: req.user.userId }).populate('userId', 'firstName lastName email phone address yearOfJoining role status');
        res.json({ success: true, profile });

    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating profile'
        });
    }
});

// @route   GET /api/profile/user/:userId
// @desc    Get profile by userId (HR only)
// @access  Private (HR)
router.get('/user/:userId', protect, async (req, res) => {
    try {
        if (req.user.role !== 'HR') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        let profile = await Profile.findOne({ userId: req.params.userId }).populate('userId', 'firstName lastName email phone address yearOfJoining role status');

        if (!profile) {
            return res.status(404).json({ success: false, message: 'Profile not found' });
        }

        res.json({
            success: true,
            profile
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching profile'
        });
    }
});

module.exports = router;
