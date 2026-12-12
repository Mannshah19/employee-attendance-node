const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema(
    {
        faculty: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Faculty',
            required: [true, 'Faculty ID is required']
        },
        date: {
            type: String,
            required: [true, 'Attendance date is required'],
            match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format']
        },
        status: {
            type: String,
            enum: ['Present', 'Absent', 'Late', 'Half-Day', 'Leave'],
            default: 'Present',
            required: [true, 'Attendance status is required']
        },
        checkInTime: {
            type: Date,
            default: Date.now
        },
        checkOutTime: {
            type: Date,
            default: null
        },
        remarks: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

AttendanceSchema.index({ faculty: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", AttendanceSchema);
