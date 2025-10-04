// src/middleware/errorMiddleware.js

const AppError = require('../utils/appError');

/**
 * Centralized error handler middleware
 * @param {Object} err - Error thrown
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next middleware function
 */
const errorMiddleware = (err, req, res, next) => {
    // If the error is not an instance of AppError, we make it one
    if (!(err instanceof AppError)) {
        err = new AppError('Internal Server Error', 500, 'InternalError', { message: err.message });
    }

    // Log the error details (you can implement more advanced logging here)
    console.error(err);

    // Send the error response
    res.status(err.statusCode).json({
        success: false,
        errorType: err.errorType,
        message: err.message,
        details: err.details || {},
    });
};

module.exports = errorMiddleware;
