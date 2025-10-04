// /auth/events.js
const EventEmitter = require('events');

// Create a new instance of EventEmitter
class AuthEmitter extends EventEmitter { }
const authEmitter = new AuthEmitter();

// Define events for user registration, login, session creation, etc.
const USER_REGISTERED = 'user-registered';
const CREATE_SESSION_DEVICE = 'create-session-device';
const LOGIN_SUCCESS = 'login-success';


// Exporting the emitter and events
module.exports = {
    authEmitter,
    USER_REGISTERED,
    CREATE_SESSION_DEVICE,
    LOGIN_SUCCESS,
};
