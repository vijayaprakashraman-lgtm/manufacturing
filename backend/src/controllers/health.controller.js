const { Request, Response, NextFunction } = require('express');
const mongoose = require('mongoose');

exports.checkHealth = async (req, res, next) => {
  let dbStatus = 'disconnected';
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      await mongoose.connection.db.admin().ping();
      dbStatus = 'connected';
    }
  } catch (error) {
    console.error('Database health check failed:', error.message);
    dbStatus = 'error';
  }

  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      database: dbStatus,
      api: 'operational',
    },
  });
};
