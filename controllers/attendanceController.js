const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');

const getTodayDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const isValidDateString = (dateStr) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr);

const allowedStatuses = ['Present', 'Absent', 'Late', 'Half-Day', 'Leave'];

module.exports.markAttendance = async (req, res) => {
    try {
        const { date, status, remarks } = req.body;
        const targetDate = date || getTodayDate();

        if (!isValidDateString(targetDate)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format...!"
            });
        }

        if (status !== undefined && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: `Invalid Status. Allowed values: ${allowedStatuses.join(', ')}`
            });
        }

        const existingAttendance = await Attendance.findOne({
            faculty: req.faculty.id,
            date: targetDate
        });

        if (existingAttendance) {
            return res.status(409).json({
                message: `Attendance Already Marked for ${targetDate}...!`
            });
        }

        const attendance = await Attendance.create({
            faculty: req.faculty.id,
            date: targetDate,
            status: status || 'Present',
            checkInTime: new Date(),
            remarks: remarks || ''
        });

        const populatedAttendance = await Attendance.findById(attendance._id).populate(
            'faculty',
            'name email department designation'
        );

        return res.status(201).json({
            message: "Attendance Marked Successfully...!",
            data: populatedAttendance
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: "Attendance Already Marked for This Date...!"
            });
        }
        return res.status(500).json({
            message: "Unable to Mark Attendance...!",
            err: err.message
        });
    }
};

module.exports.checkOutAttendance = async (req, res) => {
    try {
        const today = getTodayDate();

        const attendance = await Attendance.findOne({
            faculty: req.faculty.id,
            date: today
        });

        if (!attendance) {
            return res.status(404).json({
                message: "No Attendance Record Found for Today...!"
            });
        }

        if (attendance.checkOutTime) {
            return res.status(409).json({
                message: "Already Checked Out Today...!"
            });
        }

        attendance.checkOutTime = new Date();
        await attendance.save();

        return res.status(200).json({
            message: "Checked Out Successfully...!",
            data: attendance
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Check Out...!",
            err: err.message
        });
    }
};

module.exports.getTodayAttendance = async (req, res) => {
    try {
        const today = getTodayDate();
        const filter = { date: today };

        if (req.faculty.role !== 'admin') {
            filter.faculty = req.faculty.id;
        }

        const records = await Attendance.find(filter)
            .populate('faculty', 'name email department designation')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            date: today,
            count: records.length,
            data: records
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Fetch Today's Attendance...!",
            err: err.message
        });
    }
};

module.exports.getAttendance = async (req, res) => {
    try {
        const { date, startDate, endDate, status, facultyId } = req.query;
        const filter = {};

        if (req.faculty.role !== 'admin') {
            filter.faculty = req.faculty.id;
        } else if (facultyId) {
            if (!mongoose.Types.ObjectId.isValid(facultyId)) {
                return res.status(400).json({
                    message: "Invalid Faculty ID...!"
                });
            }
            filter.faculty = facultyId;
        }

        if (date) {
            if (!isValidDateString(date)) {
                return res.status(400).json({
                    message: "Date filter must be in YYYY-MM-DD format...!"
                });
            }
            filter.date = date;
        } else if (startDate || endDate) {
            filter.date = {};
            if (startDate) {
                if (!isValidDateString(startDate)) {
                    return res.status(400).json({
                        message: "startDate must be in YYYY-MM-DD format...!"
                    });
                }
                filter.date.$gte = startDate;
            }
            if (endDate) {
                if (!isValidDateString(endDate)) {
                    return res.status(400).json({
                        message: "endDate must be in YYYY-MM-DD format...!"
                    });
                }
                filter.date.$lte = endDate;
            }
        }

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: `Invalid Status. Allowed values: ${allowedStatuses.join(', ')}`
                });
            }
            filter.status = status;
        }

        const records = await Attendance.find(filter)
            .populate('faculty', 'name email department designation')
            .sort({ date: -1, createdAt: -1 });

        return res.status(200).json({
            count: records.length,
            data: records
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Fetch Attendance Records...!",
            err: err.message
        });
    }
};

module.exports.getSingleAttendance = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Attendance ID...!"
            });
        }

        const attendance = await Attendance.findById(req.params.id).populate(
            'faculty',
            'name email department designation'
        );

        if (!attendance) {
            return res.status(404).json({
                message: "Attendance Record Not Found...!"
            });
        }

        if (req.faculty.role !== 'admin' && attendance.faculty._id.toString() !== req.faculty.id) {
            return res.status(403).json({
                message: "Access Denied to This Attendance Record...!"
            });
        }

        return res.status(200).json({
            data: attendance
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Fetch Attendance Record...!",
            err: err.message
        });
    }
};

module.exports.updateAttendance = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Attendance ID...!"
            });
        }

        const attendance = await Attendance.findById(req.params.id);

        if (!attendance) {
            return res.status(404).json({
                message: "Attendance Record Not Found...!"
            });
        }

        if (req.faculty.role !== 'admin' && attendance.faculty.toString() !== req.faculty.id) {
            return res.status(403).json({
                message: "Access Denied to Update This Attendance Record...!"
            });
        }

        const { status, remarks, checkOutTime } = req.body;

        if (status !== undefined) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: `Invalid Status. Allowed values: ${allowedStatuses.join(', ')}`
                });
            }
            attendance.status = status;
        }

        if (remarks !== undefined) {
            attendance.remarks = remarks;
        }

        if (checkOutTime !== undefined) {
            attendance.checkOutTime = checkOutTime;
        }

        await attendance.save();

        return res.status(200).json({
            message: "Attendance Updated Successfully...!",
            data: attendance
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Update Attendance Record...!",
            err: err.message
        });
    }
};

module.exports.deleteAttendance = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Attendance ID...!"
            });
        }

        const attendance = await Attendance.findById(req.params.id);

        if (!attendance) {
            return res.status(404).json({
                message: "Attendance Record Not Found...!"
            });
        }

        if (req.faculty.role !== 'admin' && attendance.faculty.toString() !== req.faculty.id) {
            return res.status(403).json({
                message: "Access Denied to Delete This Attendance Record...!"
            });
        }

        await attendance.deleteOne();

        return res.status(200).json({
            message: "Attendance Deleted Successfully...!",
            id: attendance._id
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Delete Attendance Record...!",
            err: err.message
        });
    }
};
