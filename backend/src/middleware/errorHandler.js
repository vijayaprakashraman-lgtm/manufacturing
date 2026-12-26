const { Request, Response, NextFunction } = require('express');



exports.errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Sanitize MongoDB duplicate key error E11000
  if (err.code === 11000 || (err.message && err.message.includes('E11000'))) {
    statusCode = 409;
    const fieldMatch = err.message.match(/index: ([\w_]+)/);
    const fieldName = fieldMatch ? fieldMatch[1].replace(/_\d+$/, '') : 'record';
    message = `A ${fieldName} with this value already exists in the system.`;
  }

  console.error(`[Error ${statusCode}] ${message} - ${req.method} ${req.originalUrl}`);

  res.status(statusCode).json({
    success: false,
    error: {
      code: statusCode,
      message: message,
    },
    timestamp: new Date().toISOString(),
  });
};
