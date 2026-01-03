const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { generateToken } = require('../utils/jwtUtils');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/auth/login
// @desc    Universal login for both HR and Employee
// @access  Public
router.post('/login',
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('password').notEmpty().withMessage('Password is required')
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

      const { userId, password } = req.body;

      // Find user by userId
      const user = await User.findOne({ userId: userId.toUpperCase() });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Generate token
      const token = generateToken(user);

      // Send response
      res.json({
        success: true,
        token,
        user: {
          id: user._id,
          userId: user.userId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status
        },
        requirePasswordChange: user.status === 'FIRST_LOGIN_PENDING'
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during login'
      });
    }
  }
);

// @route   POST /api/auth/hr-login
// @desc    HR-specific login (validates HR in userId)
// @access  Public
router.post('/hr-login',
  [
    body('userId').notEmpty().withMessage('User ID is required')
      .custom((value) => {
        if (!value.includes('HR')) {
          throw new Error('Invalid HR User ID format');
        }
        return true;
      }),
    body('password').notEmpty().withMessage('Password is required')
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

      const { userId, password } = req.body;

      // Server-side validation: userId must contain 'HR'
      if (!User.isValidHRUserId(userId)) {
        return res.status(401).json({
          success: false,
          message: 'Invalid HR User ID'
        });
      }

      // Find user
      const user = await User.findOne({ 
        userId: userId.toUpperCase(),
        role: 'HR'
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid HR credentials'
        });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid HR credentials'
        });
      }

      // Generate token
      const token = generateToken(user);

      res.json({
        success: true,
        token,
        user: {
          id: user._id,
          userId: user.userId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status
        }
      });

    } catch (error) {
      console.error('HR login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during HR login'
      });
    }
  }
);

// @route   POST /api/auth/employee-login
// @desc    Employee-specific login
// @access  Public
router.post('/employee-login',
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('password').notEmpty().withMessage('Password is required')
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

      const { userId, password } = req.body;

      // Find employee user
      const user = await User.findOne({ 
        userId: userId.toUpperCase(),
        role: 'EMPLOYEE'
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid employee credentials'
        });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid employee credentials'
        });
      }

      // Generate token
      const token = generateToken(user);

      res.json({
        success: true,
        token,
        user: {
          id: user._id,
          userId: user.userId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status
        },
        requirePasswordChange: user.status === 'FIRST_LOGIN_PENDING'
      });

    } catch (error) {
      console.error('Employee login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during employee login'
      });
    }
  }
);

// @route   POST /api/auth/change-password
// @desc    Change password (required on first login for employees)
// @access  Private
router.post('/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .notEmpty().withMessage('New password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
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

      const { currentPassword, newPassword } = req.body;

      // Get user with password
      const user = await User.findById(req.user._id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Verify current password
      const isPasswordValid = await user.comparePassword(currentPassword);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      // Update password and status
      user.password = newPassword;
      if (user.status === 'FIRST_LOGIN_PENDING') {
        user.status = 'ACTIVE';
      }
      user.updatedAt = Date.now();

      await user.save();

      // Generate new token with updated status
      const token = generateToken(user);

      res.json({
        success: true,
        message: 'Password changed successfully',
        token,
        user: {
          id: user._id,
          userId: user.userId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status
        }
      });

    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during password change'
      });
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        userId: req.user.userId,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        role: req.user.role,
        status: req.user.status
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
