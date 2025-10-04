const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const authRoutes = require('./auth/auth.routes');
const { requestLogger, responseLogger, errorLogger } = require('./middlewares/logger.middleware');

require('./auth/events/listeners');
const app = express();

// Middleware Setup
app.use(cors());
app.use(express.json());

app.use(morgan('dev'));

app.use(requestLogger);

// API routes
app.use('/api/v1/auth', authRoutes);

app.use(responseLogger);

app.use(errorLogger);

// Health check route
app.get('/health', (_, res) => res.send('Auth service is healthy'));

module.exports = app;
