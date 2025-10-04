const { User } = require("../models");

/**
 * Check if a user with a given email exists
 * @param {string} email - The email of the user to search for
 * @returns {Object} - The found user or null
 */
const findUserByEmail = async (email) => {
    return await User.findOne({
        where: { email },
    });
};

/**
 * Create a new user in the database
 * @param {Object} userData - The user data to be created
 * @returns {Object} - The created user
 */
const createUser = async (userData) => {
    return await User.create(userData);
};

module.exports = {
    findUserByEmail,
    createUser,
};
