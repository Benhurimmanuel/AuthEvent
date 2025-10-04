const authRepository = require('./auth.repository');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = process.env; // Load JWT secret from environment variables

// Register a new user
const registerUser = async ({ email, password, name }) => {
    // Check if user already exists
    const existingUser = await authRepository.findUserByEmail(email);
    if (existingUser) throw new Error('User already exists');

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user to the database
    const newUser = await authRepository.createUser({ email, password: hashedPassword, name });
    return newUser;
};

// User login (generate JWT token)
const loginUser = async ({ email, password }) => {
    const user = await authRepository.findUserByEmail(email);
    if (!user) return null;

    // Compare password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return null;

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
    return token;
};

module.exports = {
    registerUser,
    loginUser,
};
