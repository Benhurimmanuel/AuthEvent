// src/middleware/logger.js
const logger = require('../utils/logger'); // Assuming logger is set up as you previously showed
const { v4: uuidv4 } = require('uuid');

// Request logging middleware
const requestLogger = (req, res, next) => {
    req.requestId = uuidv4(); // Generate a unique request ID for tracking
    logger.info(`Request ${req.method} ${req.url}`, {
        requestId: req.requestId,
        headers: req.headers,
        body: req.body,
    });
    next();
};

// Response logging middleware
const responseLogger = (req, res, next) => {
    const originalSend = res.send;

    res.send = function (body) {
        logger.info(`Response ${req.method} ${req.url}`, {
            requestId: req.requestId,
            statusCode: res.statusCode,
            responseBody: body,
        });
        originalSend.call(this, body);
    };

    next();
};

// Error handling middleware
const errorLogger = (err, req, res, next) => {
    logger.error(`Error in ${req.method} ${req.url}`, {
        requestId: req.requestId,
        message: err.message,
        stack: err.stack,
    });
    res.status(500).json({ message: 'Internal Server Error' });
};

module.exports = { requestLogger, responseLogger, errorLogger };
