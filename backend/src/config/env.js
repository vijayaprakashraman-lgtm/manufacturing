const dotenv = require('dotenv');
const path = require('path');

// Load .env from backend directory or fallback to current directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // fallback to local .env

exports.ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || '',
  SUPER_ADMIN_USERNAME: process.env.SUPER_ADMIN_USERNAME || 'superadmin@villzone.com',
  SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123',
};
