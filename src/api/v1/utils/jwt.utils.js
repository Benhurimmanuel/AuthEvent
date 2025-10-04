const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRATION } = require('../config/jwt.config');

/**
 * Generate a JWT token
 * @param {Object} payload - The payload to encode
 * @returns {string} - The generated JWT token
 */
const generateToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRATION,
    });
};

/**
 * Verify a JWT token and return the decoded payload
 * @param {string} token - The JWT token to verify
 * @returns {Object} - Decoded token payload
 */
const verifyToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
};

/**
 * Express middleware to authenticate the user
 */
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Token expired or invalid' });
    }
};

module.exports = {
    generateToken,
    verifyToken,
    authenticate,
};
