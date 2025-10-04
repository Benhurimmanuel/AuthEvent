// src/utils/logger.js
const { createLogger, transports, format } = require('winston');

const logger = createLogger({
    level: 'info',
    format: format.combine(
        format.timestamp(),
        format.errors({ stack: true }),
        format.splat(),
        format.json()
    ),
    defaultMeta: { service: 'auth-service' },
    transports: [
        new transports.Console(),
        // Optionally add file transports for error logs, etc.
    ],
});

module.exports = logger;
