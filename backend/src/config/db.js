const mongoose = require('mongoose');
const { ENV } = require('./env');

exports.connectDB = async () => {
  try {
    const mongoURI = process.env.DATABASE_URL || ENV.DATABASE_URL;
    if (!mongoURI) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    const conn = await mongoose.connect(mongoURI);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);

    // Drop legacy non-sparse userId_1 index on employees collection if present
    try {
      const db = conn.connection.db;
      if (db) {
        const collections = await db.listCollections({ name: 'employees' }).toArray();
        if (collections.length > 0) {
          const empColl = db.collection('employees');
          const indexes = await empColl.indexes();
          const legacyUserIdIdx = indexes.find((idx) => idx.name === 'userId_1' && !idx.sparse);
          if (legacyUserIdIdx) {
            console.log('[Database] Dropping legacy non-sparse index userId_1 on employees collection...');
            await empColl.dropIndex('userId_1');
            console.log('[Database] Legacy index userId_1 dropped successfully.');
          }
        }
      }
    } catch (indexErr) {
      console.warn('[Database] Index cleanup notice:', indexErr.message);
    }
  } catch (error) {
    console.error(`[Database] Error connecting to MongoDB: ${(error).message}`);
    process.exit(1);
  }
};
