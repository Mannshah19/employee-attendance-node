const mongoose = require('mongoose');

const FacultySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true
        },
        email: {
            type: String,
            unique: true,
            required: [true, 'Email is required'],
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, 'Password is required']
        },
        department: {
            type: String,
            trim: true,
            default: 'General'
        },
        designation: {
            type: String,
            trim: true,
            default: 'Faculty'
        },
        role: {
            type: String,
            enum: ['faculty', 'admin'],
            default: 'faculty'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Faculty", FacultySchema);
