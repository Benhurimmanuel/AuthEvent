const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const authRepository = require('./auth.repository');
const jwtConfig = require('../config/jwt.config');

// Register a new user and login immediately
const registerUser = async ({ email, password, name, userAgent, ipAddress }) => {
    // Check if the user already exists
    const existingUser = await authRepository.findUserByEmail(email);
    if (existingUser) throw new Error('User already exists');

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user in the 'User' table
    const newUser = await authRepository.createUser({ email, name });

    // Set reset token expiry (1 hour from registration)
    const resetTokenExpiry = new Date(Date.now() + 3600 * 1000); // 1 hour expiry

    // Create the corresponding Auth record for this user
    const authData = {
        user_id: newUser.id,
        identifier: email,
        password_hash: hashedPassword,
        type: 'email', // Assuming you're handling email login
        reset_token_expiry: resetTokenExpiry,
    };

    const authRecord = await authRepository.createAuth(authData);

    // Generate Access and Refresh tokens for the user
    const accessToken = jwt.sign(
        { id: newUser.id, email: email },
        jwtConfig.secret,
        { expiresIn: '15m' } // 15 minutes expiration
    );

    const refreshToken = uuidv4(); // UUID as the refresh token
    await authRepository.createSession({
        user_id: newUser.id,
        refresh_token: refreshToken,
        user_agent: userAgent,
        ip_address: ipAddress,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Refresh token expires in 30 days
    });

    // Return both tokens and user info
    return { accessToken, refreshToken, userId: newUser.id };
};

// User login (generate JWT token and refresh token)
const loginUser = async ({ email, password, userAgent, ipAddress }) => {
    // Find the Auth record for this user
    const authRecord = await authRepository.findAuthByEmail(email);
    if (!authRecord) return null;

    // Compare the provided password with the stored hash
    const isMatch = await bcrypt.compare(password, authRecord.password_hash);
    if (!isMatch) return null;

    // Generate the access token (JWT)
    const accessToken = jwt.sign(
        { id: authRecord.user_id, email: authRecord.identifier },
        jwtConfig.secret,
        { expiresIn: '15m' } // Short expiration for access token
    );

    // Generate the refresh token
    const refreshToken = uuidv4(); // Use a UUID as the refresh token

    // Create session with the refresh token
    // await authRepository.createSession({
    //     user_id: authRecord.user_id,
    //     refresh_token: refreshToken,
    //     user_agent: userAgent,
    //     ip_address: ipAddress,
    //     expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Refresh token expiration (30 days)
    // });

    return { accessToken, refreshToken, userId: authRecord.user_id };
};

// Refresh the JWT token using the refresh token
const refreshAccessToken = async (refreshToken) => {
    // Find the session by refresh token
    const session = await authRepository.findSessionByRefreshToken(refreshToken);
    if (!session) return null; // Invalid refresh token

    // Generate a new access token
    const newAccessToken = jwt.sign(
        { id: session.user_id, email: session.user_email },
        jwtConfig.secret,
        { expiresIn: '15m' }
    );

    // Optionally, rotate the refresh token (security measure)
    const newRefreshToken = uuidv4();
    await authRepository.updateSessionRefreshToken(session.session_id, newRefreshToken);

    return { newAccessToken, newRefreshToken };
};

// Create or update device and session
const createDeviceAndSession = async (userId, userAgent, ipAddress) => {
    const deviceInfo = {
        device_name: userAgent,
        device_type: /mobile/i.test(userAgent) ? 'mobile' : 'desktop',
        device_fingerprint: `${userId}-${userAgent}-${ipAddress}`,
    };

    // Check if device already exists for this user
    const existingDevice = await authRepository.findDeviceByFingerprint(userId, deviceInfo.device_fingerprint);
    if (existingDevice) {
        await authRepository.updateDeviceLastUsed(userId, deviceInfo.device_fingerprint);
    } else {
        await authRepository.createDevice({
            user_id: userId,
            device_name: deviceInfo.device_name,
            device_type: deviceInfo.device_type,
            device_fingerprint: deviceInfo.device_fingerprint,

        });
    }

    // Session info
    const sessionInfo = {
        session_id: uuidv4(),
        user_id: userId,
        refresh_token: uuidv4(),
        user_agent: userAgent,
        ip_address: ipAddress,
        expires_at: new Date(Date.now() + 3600 * 1000), // 1 hour expiration for session
    };

    // Create or update session for the user
    const existingSession = await authRepository.findSessionByUserId(userId);
    if (existingSession) {
        await authRepository.updateSessionLastUsedAt(userId, existingSession.session_id);
    } else {
        await authRepository.createSession(sessionInfo);
    }
};

// Controller endpoint to remove a device
const removeDevice = async (req, res) => {
    try {
        const { userId, deviceFingerprint } = req.body;

        // Check if the device exists for the user
        const device = await authRepository.findDeviceByFingerprint(userId, deviceFingerprint);

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        // Delete the device
        await authRepository.deleteDevice(userId, deviceFingerprint);

        res.status(200).json({ message: 'Device removed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
};


module.exports = {
    registerUser,
    loginUser,
    refreshAccessToken,
    createDeviceAndSession,
};
