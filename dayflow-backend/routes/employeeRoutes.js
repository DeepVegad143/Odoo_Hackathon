const express = require('express');
const router = express.Router();
const { protect, authorize, checkPasswordStatus } = require('../middleware/authMiddleware');

// @route   GET /api/employee/profile
// @desc    Get employee profile
// @access  Private/Employee
router.get('/profile',
  protect,
  authorize('EMPLOYEE'),
  async (req, res) => {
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
          status: req.user.status,
          yearOfJoining: req.user.yearOfJoining
        }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

// @route   PUT /api/employee/profile
// @desc    Update employee profile
// @access  Private/Employee
router.put('/profile',
  protect,
  authorize('EMPLOYEE'),
  checkPasswordStatus,
  async (req, res) => {
    try {
      const { email } = req.body;

      const user = await require('../models/User').findById(req.user._id);

      if (email) {
        user.email = email.toLowerCase().trim();
        user.updatedAt = Date.now();
        await user.save();
      }

      res.json({
        success: true,
        message: 'Profile updated successfully',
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
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

module.exports = router;
