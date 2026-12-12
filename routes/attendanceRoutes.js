const express = require('express');
const route = express.Router();
const attendanceCtl = require('../controllers/attendanceController');
const authentication = require('../middleware/auth');

route.use(authentication);

route.post('/mark', attendanceCtl.markAttendance);
route.put('/checkout', attendanceCtl.checkOutAttendance);
route.get('/today', attendanceCtl.getTodayAttendance);
route.get('/', attendanceCtl.getAttendance);
route.get('/:id', attendanceCtl.getSingleAttendance);
route.put('/:id', attendanceCtl.updateAttendance);
route.delete('/:id', attendanceCtl.deleteAttendance);

module.exports = route;
