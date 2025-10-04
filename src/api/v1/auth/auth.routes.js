// src/routes/authRoutes.js
const express = require('express');
const authController = require('./auth.controller');
const { validateRegistration, validateLogin } = require('./auth.validation');

const router = express.Router();

// Register route
router.post('/register', validateRegistration, authController.registerUser);

// Login route
router.post('/login', validateLogin, authController.loginUser);

module.exports = router;
