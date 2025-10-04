require('dotenv').config();

const jwtConfig = {
    secret: process.env.JWT_SECRET || 'default_secret',
    expiration: process.env.JWT_EXPIRATION || '1h',
};

module.exports = jwtConfig;
