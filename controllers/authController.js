const Faculty = require('../models/Faculty');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (faculty) => {
    return jwt.sign(
        {
            id: faculty._id,
            email: faculty.email,
            role: faculty.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};

module.exports.register = async (req, res) => {
    try {
        const { name, email, password, confirmPassword, department, designation, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, Email and Password are Required...!"
            });
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Please Enter Valid Email...!"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long...!"
            });
        }

        if (confirmPassword !== undefined && password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not Match...!"
            });
        }

        const existingFaculty = await Faculty.findOne({
            email: email.toLowerCase()
        });

        if (existingFaculty) {
            return res.status(409).json({
                message: "Email Already Registered...!"
            });
        }

        const hashPassword = await bcrypt.hash(password, 12);

        const faculty = await Faculty.create({
            name,
            email,
            password: hashPassword,
            department,
            designation,
            role: role === 'admin' ? 'admin' : 'faculty'
        });

        return res.status(201).json({
            message: "Faculty Registered Successfully...!",
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                department: faculty.department,
                designation: faculty.designation,
                role: faculty.role
            }
        });
    } catch (err) {
        return res.status(500).json({
            message: "Registration Failed...!",
            err: err.message
        });
    }
};

module.exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and Password are Required...!"
            });
        }

        const faculty = await Faculty.findOne({
            email: email.toLowerCase()
        });

        if (!faculty) {
            return res.status(401).json({
                message: "Invalid Email...!"
            });
        }

        const isMatch = await bcrypt.compare(password, faculty.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Password...!"
            });
        }

        const token = generateToken(faculty);

        return res.status(200).json({
            message: "Faculty Login Successfully...!",
            token,
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                department: faculty.department,
                designation: faculty.designation,
                role: faculty.role
            }
        });
    } catch (err) {
        return res.status(500).json({
            message: "Login Failed...!",
            err: err.message
        });
    }
};

module.exports.getProfile = async (req, res) => {
    try {
        const faculty = await Faculty.findById(req.faculty.id).select('-password');

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty Not Found...!"
            });
        }

        return res.status(200).json({
            data: faculty
        });
    } catch (err) {
        return res.status(500).json({
            message: "Unable to Fetch Profile...!",
            err: err.message
        });
    }
};
