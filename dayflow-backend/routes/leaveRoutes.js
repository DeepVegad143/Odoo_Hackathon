const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const Leave = require('../models/Leave');

// @route   POST /api/leave/apply
// @desc    Apply for leave
// @access  Private/Employee
router.post('/apply', protect, authorize('EMPLOYEE'), async (req, res) => {
    try {
        const { startDate, endDate, type, reason } = req.body;

        const leave = new Leave({
            userId: req.user.userId,
            startDate,
            endDate,
            type,
            reason
        });

        await leave.save();

        res.status(201).json({
            success: true,
            message: 'Leave application submitted successfully',
            leave
        });
    } catch (error) {
        console.error('Apply leave error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/leave/my-leaves
// @desc    Get employee's leave history
// @access  Private/Employee
router.get('/my-leaves', protect, authorize('EMPLOYEE'), async (req, res) => {
    try {
        const leaves = await Leave.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.json({ success: true, count: leaves.length, leaves });
    } catch (error) {
        console.error('Get my leaves error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/leave/all
// @desc    Get all leave requests (HR only)
// @access  Private/HR
router.get('/all', protect, authorize('HR'), async (req, res) => {
    try {
        // Since Leave.userId stores the custom string ID, let's find the user first or use aggregation
        // To keep it simple and match what we did elsewhere:
        const leaves = await Leave.find().sort({ createdAt: -1 });

        // We need to enrich with user details. Since userId is not ObjectId, populate won't work automatically 
        // unless we specified the localField/foreignField in the model.
        // Let's do a manual join or aggregation if needed, but for now, let's just return what we have.
        // Wait, if I want to display names, I need the user objects.

        const enrichedLeaves = await Promise.all(leaves.map(async (leave) => {
            const user = await User.findOne({ userId: leave.userId }).select('firstName lastName userId');
            return {
                ...leave.toObject(),
                userId: user || { userId: leave.userId, firstName: 'Unknown', lastName: 'User' }
            };
        }));

        res.json({ success: true, count: leaves.length, leaves: enrichedLeaves });
    } catch (error) {
        console.error('Get all leaves error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/leave/:id/status
// @desc    Approve/Reject leave request
// @access  Private/HR
router.put('/:id/status', protect, authorize('HR'), async (req, res) => {
    try {
        const { status, adminComments } = req.body;

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const leave = await Leave.findById(req.params.id);
        if (!leave) {
            return res.status(404).json({ success: false, message: 'Leave request not found' });
        }

        leave.status = status;
        leave.adminComments = adminComments;
        leave.processedBy = req.user.userId;
        await leave.save();

        res.json({
            success: true,
            message: `Leave request ${status.toLowerCase()}`,
            leave
        });

    } catch (error) {
        console.error('Update leave status error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
