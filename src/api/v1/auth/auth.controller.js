// src/controllers/authController.js
const authService = require('./auth.service');
const { validationResult } = require('express-validator');

// User registration (signup)
const registerUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { email, password, name } = req.body;
        const newUser = await authService.registerUser({ email, password, name });
        res.status(201).json({ message: 'User registered successfully', user: newUser });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
};

// User login (authentication)
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const token = await authService.loginUser({ email, password });
        if (!token) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
};
