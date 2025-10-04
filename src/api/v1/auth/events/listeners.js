// /auth/events/listeners.js
const { authEmitter, USER_REGISTERED, LOGIN_SUCCESS, DEVICE_ADDED, CREATE_SESSION_DEVICE } = require('./events');
const authService = require('./../auth.service');


// Listen for user registration event
authEmitter.on(USER_REGISTERED, async (userId, email, userAgent, ipAddress) => {
    try {
        // Create a session for the new user
        await authService.createDeviceAndSession(userId, userAgent, ipAddress);
    } catch (error) {
        console.error('Error creating session:', error);
    }
});

// Listen for login success event
authEmitter.on(LOGIN_SUCCESS, async (userId, email, userAgent, ipAddress) => {
    try {
        // Create or update the session and device info
        await authService.createDeviceAndSession(userId, userAgent, ipAddress);
    } catch (error) {
        console.error('Error handling login:', error);
    }
});

authEmitter.on(CREATE_SESSION_DEVICE, async (userId, email, userAgent, ipAddress) => {
    try {
        // Create or update the session and device info
        await authService.createDeviceAndSession(userId, userAgent, ipAddress);
        console.log(`Device and session created for user: ${email}`);
    } catch (error) {
        console.error('Error handling login:', error);
    }
})
