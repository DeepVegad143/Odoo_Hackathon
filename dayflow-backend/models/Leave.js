const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        ref: 'User'
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    type: {
        type: String,
        enum: ['SICK', 'CASUAL', 'PAID', 'UNPAID', 'EMERGENCY', 'Paid Leave', 'Sick Leave', 'Unpaid Leave', 'Emergency Leave', 'Casual Leave'],
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING'
    },
    adminComments: {
        type: String
    },
    processedBy: {
        type: String,
        ref: 'User'
    }
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
