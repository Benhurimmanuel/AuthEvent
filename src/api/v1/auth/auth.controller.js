const { MAX_ACTIVE_DEVICE_COUNT } = require('../constants/variables');
const authService = require('./auth.service');
const { validationResult } = require('express-validator');

// User registration (signup)
const registerUser = async (req, res) => {
    try {
        // Validate input fields
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        // Destructure user details from request body
        const { email, password, name } = req.body;

        // Call the service to register the user
        const newUser = await authService.registerUser({ email, password, name });

        // Capture device and session info from request headers
        const userAgent = req.headers['user-agent'];
        const ipAddress = req.ip || req.connection.remoteAddress;
        // Create device and session for the registered user
        await authService.createDeviceAndSession(newUser.dataValues.id, userAgent, ipAddress);

        res.status(201).json({ message: 'User registered successfully', user: newUser });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
};

// User login (authentication)
const loginUser = async (req, res) => {
    try {
        // Destructure email and password from request body
        const { email, password } = req.body;



        // Call the service to authenticate user and generate token
        const { accessToken, refreshToken, deviceCount, userId } = await authService.loginUser({ email, password });



        if (!accessToken || !refreshToken) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }


        // Capture device and session info from request headers
        const userAgent = req.headers['user-agent'];
        const ipAddress = req.ip || req.connection.remoteAddress;

        // check if user device count is reached
        if (deviceCount >= 0 && deviceCount === MAX_ACTIVE_DEVICE_COUNT) {
            return res.status(403).json({ message: 'Max Device Registered' });
        }


        // Create device and session for the logged-in user
        await authService.createDeviceAndSession(userId, userAgent, ipAddress);

        res.status(200).json({ message: 'Login successful', accessToken, refreshToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
};
