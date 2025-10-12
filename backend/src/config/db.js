// src/config/db.js
import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Get connection URI from environment variables
    const uri = process.env.MONGO_URI;

    if (!uri) {
      throw new Error('❌ MONGO_URI not set in environment variables');
    }

    // Warn if pointing to localhost (for safety)
    if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
      console.warn('⚠️ Using local MongoDB connection. Ensure local MongoDB is running.');
    }

    // Enable stricter query parsing
    mongoose.set('strictQuery', true);

    // Connect to MongoDB Atlas
    await mongoose.connect(uri, {
      dbName: 'gramconnectDB', // 👈 Database name (you can change to 'gramconnect_db' if you want)
      serverSelectionTimeoutMS: 10000, // Fail connection fast if not reachable
      socketTimeoutMS: 45000,          // Network socket timeout
    });

    console.log('✅ MongoDB Connected Successfully');
  } catch (err) {
    console.error('❌ MongoDB Connection Failed:', err.message);
    process.exit(1); // Stop the server if database fails
  }
};
