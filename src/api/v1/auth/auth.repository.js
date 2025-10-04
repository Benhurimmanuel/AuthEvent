const { User, Auth, Device, Session } = require('../models');

// Find a user by email
const findUserByEmail = async (email) => {
    try {
        return await User.findOne({
            where: { email },
        });
    } catch (error) {
        console.error("Error finding user by email:", error);
        throw error; // Rethrow the error to handle it upstream if needed
    }
};

// Create a new user (only user-related fields)
const createUser = async ({ email, name }) => {
    try {
        return await User.create({ email, name });
    } catch (error) {
        console.error("Error creating user:", error);
        throw error;
    }
};

// Create a new Auth record for a user (authentication-related)
const createAuth = async (authData) => {
    try {
        if (authData.type !== 'phone') {
            authData.type = 'email'; // Force the type to be 'email' for email-based login
        }

        return await Auth.create(authData);
    } catch (error) {
        console.error("Error creating auth record:", error);
        throw error;
    }
};

// Find Auth record by email
const findAuthByEmail = async (email) => {
    try {
        return await Auth.findOne({
            where: { identifier: email },
            include: {
                model: User,
                attributes: ['id', 'email', 'name'],
            },
        });
    } catch (error) {
        console.error("Error finding auth by email:", error);
        throw error;
    }
};

// Find session by refresh token
const findSessionByRefreshToken = async (refreshToken) => {
    try {
        return await Session.findOne({
            where: { refresh_token: refreshToken },
        });
    } catch (error) {
        console.error("Error finding session by refresh token:", error);
        throw error;
    }
};

// Create a new session
const createSession = async (sessionData) => {
    try {
        return await Session.create(sessionData);
    } catch (error) {
        console.error("Error creating session:", error);
        throw error;
    }
};

// Update session's refresh token
const updateSessionRefreshToken = async (sessionId, newRefreshToken) => {
    try {
        return await Session.update(
            { refresh_token: newRefreshToken },
            { where: { session_id: sessionId }, returning: true }
        );
    } catch (error) {
        console.error("Error updating session refresh token:", error);
        throw error;
    }
};

// Find device by fingerprint for a user
const findDeviceByFingerprint = async (userId, deviceFingerprint) => {
    try {
        return await Device.findOne({
            where: { user_id: userId, device_fingerprint: deviceFingerprint },
        });
    } catch (error) {
        console.error("Error finding device by fingerprint:", error);
        throw error;
    }
};

// Update the device's last used timestamp
const updateDeviceLastUsed = async (userId, deviceFingerprint) => {
    try {
        return await Device.update(
            { last_used: new Date() },
            { where: { user_id: userId, device_fingerprint: deviceFingerprint }, returning: true }
        );
    } catch (error) {
        console.error("Error updating device's last used timestamp:", error);
        throw error;
    }
};

// Create a new device
const createDevice = async (deviceData) => {
    try {
        return await Device.create(deviceData);
    } catch (error) {
        console.error("Error creating device:", error);
        throw error;
    }
};

// Find session by user ID
const findSessionByUserId = async (userId) => {
    try {
        return await Session.findOne({
            where: { user_id: userId },
        });
    } catch (error) {
        console.error("Error finding session by user ID:", error);
        throw error;
    }
};

// Update session's last used timestamp
const updateSessionLastUsedAt = async (userId, sessionId) => {
    try {
        return await Session.update(
            { last_used_at: new Date() },
            { where: { user_id: userId, session_id: sessionId }, returning: true }
        );
    } catch (error) {
        console.error("Error updating session's last used timestamp:", error);
        throw error;
    }
};

// Find device by fingerprint for a user
const findDeviceCount = async (userId) => {
    try {
        return await Device.count({
            where: { user_id: userId, },
        });
    } catch (error) {
        console.error("Error finding device by fingerprint:", error);
        throw error;
    }
};

module.exports = {
    findUserByEmail,
    createUser,
    createAuth,
    findAuthByEmail,
    findSessionByRefreshToken,
    createSession,
    updateSessionRefreshToken,
    findDeviceByFingerprint,
    updateDeviceLastUsed,
    createDevice,
    findSessionByUserId,
    updateSessionLastUsedAt,
    findDeviceCount
};
