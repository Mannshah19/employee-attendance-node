const express = require('express');
const route = express.Router();
const authCtl = require('../controllers/authController');
const authentication = require('../middleware/auth');

route.post('/register', authCtl.register);
route.post('/login', authCtl.login);
route.get('/profile', authentication, authCtl.getProfile);

module.exports = route;
