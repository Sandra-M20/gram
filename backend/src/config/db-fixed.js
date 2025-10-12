import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    
    if (!uri) {
      console.log('⚠️ MONGO_URI not found in environment variables');
      console.log('⚠️ Server will run without database connection');
      return false;
    }

    // Check if trying to connect to localhost (which won't work)
    if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
      console.log('⚠️ MONGO_URI is pointing to localhost, but no local MongoDB is running');
      console.log('⚠️ Please update MONGO_URI to point to MongoDB Atlas');
      console.log('⚠️ Server will continue without database');
      return false;
    }

    console.log('🔌 Connecting to MongoDB Atlas...');
    mongoose.set('strictQuery', true);
    
    await mongoose.connect(uri, { 
      dbName: 'gramconnect',
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB Atlas connected successfully');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('⚠️ Server will continue without database');
    return false;
  }
};
