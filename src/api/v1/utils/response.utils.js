// src/utils/responseHandler.js

/**
 * Standardized response handler for success responses
 * @param {Object} res - Response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Success message
 * @param {Object} data - The data to return (optional)
 * @param {Object} metadata - Additional metadata (optional, e.g. pagination)
 */
const sendSuccessResponse = (res, statusCode, message, data = null, metadata = null) => {
    const response = {
        success: true,
        message,
        data,
    };

    if (metadata) {
        response.metadata = metadata;
    }

    return res.status(statusCode).json(response);
};

module.exports = {
    sendSuccessResponse,
};
