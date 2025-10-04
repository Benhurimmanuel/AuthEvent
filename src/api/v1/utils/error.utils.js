// src/utils/appError.js

class AppError extends Error {
    constructor(message, statusCode, errorType = 'UnknownError', details = {}) {
        super(message);
        this.statusCode = statusCode;
        this.errorType = errorType;
        this.details = details;
        this.isOperational = true;

        // Capture the stack trace
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
