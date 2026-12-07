import mongoose from 'mongoose';
import dns from 'dns';
import dotenv from 'dotenv';

dotenv.config();

// Fix Node.js Windows DNS SRV Lookup issue for MongoDB Atlas (+srv)
try {
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {}

const globalCache = globalThis.__mongooseCache || (globalThis.__mongooseCache = { conn: null, promise: null });

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (globalCache.conn) {
    return globalCache.conn;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/social_trend_db';

  try {
    if (!globalCache.promise) {
      globalCache.promise = mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10
      });
    }
    const conn = await globalCache.promise;
    globalCache.conn = conn;
    console.log(`🍃 MongoDB Connected Successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    globalCache.promise = null;
    if (error.message.includes('querySrv') || error.message.includes('ECONNREFUSED')) {
      console.warn(`⚠️ Primary MongoDB Atlas SRV Warning: ${error.message}`);
      console.log(`🔄 Attempting direct local MongoDB connection (mongodb://127.0.0.1:27017/social_trend_db)...`);

      try {
        const localConn = await mongoose.connect('mongodb://127.0.0.1:27017/social_trend_db', {
          serverSelectionTimeoutMS: 3000
        });
        globalCache.conn = localConn;
        console.log(`🍃 Local MongoDB Connected Successfully: ${localConn.connection.host}`);
        return localConn;
      } catch (localErr) {
        console.warn(`💡 Local MongoDB instance not active. Application serving in-memory REST API data fallback.`);
      }
    } else {
      console.error(`MongoDB Connection Error: ${error.message}`);
    }
    return null;
  }
};
