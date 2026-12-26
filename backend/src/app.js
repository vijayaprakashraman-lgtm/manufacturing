const express = require('express');
const { Application, Request, Response } = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { requestLogger } = require('./middleware/requestLogger');
const { errorHandler } = require('./middleware/errorHandler');
const apiV1Router = require('./routes/v1');

const app = express();

// Security and utility middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000'],
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// API Versioning root
app.use('/api/v1', apiV1Router);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Manufacturing Management System API v1',
    documentation: '/api/v1/health',
  });
});

// 404 Not Found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 404,
      message: `Route ${req.originalUrl} not found`,
    },
  });
});

// Centralized Error Handler
app.use(errorHandler);

module.exports = app;
