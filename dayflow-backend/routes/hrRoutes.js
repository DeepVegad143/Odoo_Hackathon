const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, authorize, checkPasswordStatus } = require('../middleware/authMiddleware');
const { generateDefaultPassword, generateEmployeeUserId } = require('../utils/userUtils');

// @route   POST /api/hr/create-employee
// @desc    Create a new employee (HR only)
// @access  Private/HR
router.post('/create-employee',
  protect,
  authorize('HR'),
  checkPasswordStatus,
  [
    body('firstName').notEmpty().withMessage('First name is required')
      .isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
    body('lastName').notEmpty().withMessage('Last name is required')
      .isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
    body('email').optional().isEmail().withMessage('Invalid email format'),
    body('yearOfJoining').notEmpty().withMessage('Year of joining is required')
      .isInt({ min: 2000, max: 2100 }).withMessage('Invalid year of joining')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { firstName, lastName, email, yearOfJoining } = req.body;

      // Generate employee userId
      const { userId, serialNumber } = await generateEmployeeUserId(
        firstName,
        lastName,
        parseInt(yearOfJoining),
        User
      );

      // Check if userId already exists
      const existingUser = await User.findOne({ userId });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Employee with this ID already exists'
        });
      }

      // Generate default password
      const defaultPassword = generateDefaultPassword(firstName, lastName);

      // Create new employee
      const employee = new User({
        userId,
        password: defaultPassword,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email?.toLowerCase().trim(),
        role: 'EMPLOYEE',
        status: 'FIRST_LOGIN_PENDING',
        yearOfJoining: parseInt(yearOfJoining),
        serialNumber,
        createdBy: req.user._id
      });

      await employee.save();

      res.status(201).json({
        success: true,
        message: 'Employee created successfully',
        employee: {
          id: employee._id,
          userId: employee.userId,
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          role: employee.role,
          status: employee.status,
          yearOfJoining: employee.yearOfJoining,
          defaultPassword: defaultPassword // Send this only once during creation
        }
      });

    } catch (error) {
      console.error('Create employee error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during employee creation'
      });
    }
  }
);

// @route   GET /api/hr/employees
// @desc    Get all employees (HR only)
// @access  Private/HR
router.get('/employees',
  protect,
  authorize('HR'),
  checkPasswordStatus,
  async (req, res) => {
    try {
      const employees = await User.find({ role: 'EMPLOYEE' })
        .select('-password')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: employees.length,
        employees
      });

    } catch (error) {
      console.error('Get employees error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

// @route   GET /api/hr/employees/:id
// @desc    Get single employee by ID (HR only)
// @access  Private/HR
router.get('/employees/:id',
  protect,
  authorize('HR'),
  checkPasswordStatus,
  async (req, res) => {
    try {
      const employee = await User.findById(req.params.id)
        .select('-password');

      if (!employee || employee.role !== 'EMPLOYEE') {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }

      res.json({
        success: true,
        employee
      });

    } catch (error) {
      console.error('Get employee error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

// @route   PUT /api/hr/employees/:id
// @desc    Update employee details (HR only)
// @access  Private/HR
router.put('/employees/:id',
  protect,
  authorize('HR'),
  checkPasswordStatus,
  [
    body('firstName').optional().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
    body('lastName').optional().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
    body('email').optional().isEmail().withMessage('Invalid email format'),
    body('status').optional().isIn(['ACTIVE', 'INACTIVE']).withMessage('Invalid status')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { firstName, lastName, email, status } = req.body;

      const employee = await User.findById(req.params.id);

      if (!employee || employee.role !== 'EMPLOYEE') {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }

      // Update fields
      if (firstName) employee.firstName = firstName.trim();
      if (lastName) employee.lastName = lastName.trim();
      if (email) employee.email = email.toLowerCase().trim();
      if (status) employee.status = status;
      employee.updatedAt = Date.now();

      await employee.save();

      res.json({
        success: true,
        message: 'Employee updated successfully',
        employee: {
          id: employee._id,
          userId: employee.userId,
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          role: employee.role,
          status: employee.status
        }
      });

    } catch (error) {
      console.error('Update employee error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

// @route   DELETE /api/hr/employees/:id
// @desc    Delete/deactivate employee (HR only)
// @access  Private/HR
router.delete('/employees/:id',
  protect,
  authorize('HR'),
  checkPasswordStatus,
  async (req, res) => {
    try {
      const employee = await User.findById(req.params.id);

      if (!employee || employee.role !== 'EMPLOYEE') {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }

      // Soft delete - set status to INACTIVE
      employee.status = 'INACTIVE';
      employee.updatedAt = Date.now();
      await employee.save();

      res.json({
        success: true,
        message: 'Employee deactivated successfully'
      });

    } catch (error) {
      console.error('Delete employee error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

module.exports = router;
