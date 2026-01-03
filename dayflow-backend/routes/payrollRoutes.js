const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const Payroll = require('../models/Payroll');
const User = require('../models/User');

// @route   POST /api/payroll/generate
// @desc    Generate payroll for an employee (HR only)
// @access  Private/HR
router.post('/generate', protect, authorize('HR'), async (req, res) => {
    try {
        const { userId, month, year, basicSalary, allowances, deductions } = req.body;

        const employee = await User.findOne({ userId });
        if (!employee || employee.role !== 'EMPLOYEE') {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        const netSalary = parseFloat(basicSalary) + parseFloat(allowances || 0) - parseFloat(deductions || 0);

        // Check if payroll already exists for this month/year
        const existingPayroll = await Payroll.findOne({ userId, month, year });
        if (existingPayroll) {
            return res.status(400).json({ success: false, message: 'Payroll for this month/year already exists' });
        }

        const payroll = new Payroll({
            userId,
            month,
            year,
            basicSalary,
            allowances,
            deductions,
            netSalary,
            status: 'GENERATED'
        });

        await payroll.save();

        res.status(201).json({
            success: true,
            message: 'Payroll generated successfully',
            payroll
        });

    } catch (error) {
        console.error('Generate payroll error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/payroll/my-slips
// @desc    Get employee's payroll history
// @access  Private/Employee
router.get('/my-slips', protect, authorize('EMPLOYEE'), async (req, res) => {
    try {
        const payrolls = await Payroll.find({ userId: req.user.userId }).sort({ year: -1, month: -1 });
        res.json({ success: true, count: payrolls.length, payrolls });
    } catch (error) {
        console.error('Get my payrolls error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/payroll/all
// @desc    Get all payroll records (HR only)
// @access  Private/HR
router.get('/all', protect, authorize('HR'), async (req, res) => {
    try {
        const { month, year } = req.query;
        const query = {};
        if (month) query.month = month;
        if (year) query.year = year;

        const payrolls = await Payroll.find(query).sort({ year: -1, month: -1 });

        const enrichedPayrolls = await Promise.all(payrolls.map(async (p) => {
            const user = await User.findOne({ userId: p.userId }).select('firstName lastName userId');
            return {
                ...p.toObject(),
                userId: user || { userId: p.userId, firstName: 'Unknown', lastName: 'User' }
            };
        }));

        res.json({ success: true, count: payrolls.length, payrolls: enrichedPayrolls });
    } catch (error) {
        console.error('Get all payrolls error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/payroll/user/:userId
// @desc    Get payrolls for a specific user (HR only)
// @access  Private/HR
router.get('/user/:userId', protect, authorize('HR'), async (req, res) => {
    try {
        const payrolls = await Payroll.find({ userId: req.params.userId }).sort({ year: -1, month: -1 });
        res.json({ success: true, count: payrolls.length, payrolls });
    } catch (error) {
        console.error('Get user payrolls error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
