const app = require('./app');
const { ENV } = require('./config/env');
const { connectDB } = require('./config/db');
const { ensureSuperAdminExists } = require('./utils/initSuperAdmin');

const port = ENV.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await ensureSuperAdminExists();

  const server = app.listen(port, () => {
    console.log(`[Server] VILLZONE ERP Backend running on http://localhost:${port} in ${ENV.NODE_ENV} mode`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[Server Error] Port ${port} is in use.`);
      process.exit(1);
    } else {
      console.error('[Server Error]', err);
    }
  });

  const handleShutdown = () => {
    server.close(() => process.exit(0));
  };

  process.once('SIGINT', handleShutdown);
  process.once('SIGTERM', handleShutdown);
};

startServer();
