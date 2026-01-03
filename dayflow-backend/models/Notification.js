const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['INFO', 'WARNING', 'SUCCESS', 'ERROR'],
        default: 'INFO'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    link: {
        type: String // Optional link to redirect user
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
