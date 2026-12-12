const express = require('express');
require("dotenv").config();
const cors = require('cors');
const connectDB = require('./config/db');
const authRoute = require('./routes/authRoutes');
const attendanceRoute = require('./routes/attendanceRoutes');

const PORT = process.env.PORT || 8000;

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.status(200).json({
        message: "Employee Attendance API is Running...!"
    });
});

app.use('/api/auth', authRoute);
app.use('/api/attendance', attendanceRoute);

app.listen(PORT, () => {
    console.log(`Server Running on ${PORT}`);
    console.log(`http://localhost:${PORT}`);
});
