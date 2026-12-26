const morgan = require('morgan');
const { ENV } = require('../config/env');

const format = ENV.NODE_ENV === 'production' ? 'combined' : 'dev';

exports.requestLogger = morgan(format);
