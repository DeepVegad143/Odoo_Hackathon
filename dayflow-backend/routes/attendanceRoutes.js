const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const Attendance = require('../models/Attendance');

// @route   POST /api/attendance/check-in
// @desc    Employee check-in
// @access  Private/Employee
router.post('/check-in', protect, authorize('EMPLOYEE'), async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check if already checked in
        let attendance = await Attendance.findOne({
            userId: req.user.userId,
            date: today
        });

        if (attendance) {
            return res.status(400).json({
                success: false,
                message: 'You have already checked in today'
            });
        }

        attendance = new Attendance({
            userId: req.user.userId,
            date: today,
            checkIn: new Date(),
            status: 'PRESENT'
        });

        await attendance.save();

        res.json({
            success: true,
            message: 'Checked in successfully',
            attendance
        });

    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/attendance/check-out
// @desc    Employee check-out
// @access  Private/Employee
router.post('/check-out', protect, authorize('EMPLOYEE'), async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendance = await Attendance.findOne({
            userId: req.user.userId,
            date: today
        });

        if (!attendance) {
            return res.status(400).json({
                success: false,
                message: 'You have not checked in today'
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                success: false,
                message: 'You have already checked out today'
            });
        }

        attendance.checkOut = new Date();

        // Calculate work hours
        const duration = attendance.checkOut - attendance.checkIn; // difference in milliseconds
        const hours = duration / (1000 * 60 * 60);
        attendance.workHours = parseFloat(hours.toFixed(2));

        // Determine status update if needed (e.g. half-day if < 4 hours)
        if (attendance.workHours < 4) {
            attendance.status = 'HALF_DAY';
        }

        await attendance.save();

        res.json({
            success: true,
            message: 'Checked out successfully',
            attendance
        });

    } catch (error) {
        console.error('Check-out error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/attendance/my-attendance
// @desc    Get logged-in employee's attendance
// @access  Private/Employee
router.get('/my-attendance', protect, authorize('EMPLOYEE'), async (req, res) => {
    try {
        const attendance = await Attendance.find({ userId: req.user.userId }).sort({ date: -1 });
        res.json({ success: true, count: attendance.length, attendance });
    } catch (error) {
        console.error('Get my attendance error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/attendance/all
// @desc    Get all attendance (HR only)
// @access  Private/HR
router.get('/all', protect, authorize('HR'), async (req, res) => {
    try {
        const attendance = await Attendance.find().sort({ date: -1 });

        const enrichedAttendance = await Promise.all(attendance.map(async (att) => {
            const user = await User.findOne({ userId: att.userId }).select('firstName lastName userId');
            return {
                ...att.toObject(),
                userId: user || { userId: att.userId, firstName: 'Unknown', lastName: 'User' }
            };
        }));

        res.json({ success: true, count: attendance.length, attendance: enrichedAttendance });
    } catch (error) {
        console.error('Get all attendance error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
