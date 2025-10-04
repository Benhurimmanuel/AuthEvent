require('dotenv').config({ path: './src/api/v1/.env' }); // Point to your .env file

const jwtConfig = {
    secret: process.env.JWT_SECRET || 'default_secret',
    expiration: process.env.JWT_EXPIRATION || '1h',
};

module.exports = jwtConfig;
