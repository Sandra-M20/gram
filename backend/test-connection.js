import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async () => {
  try {
    console.log('Testing MongoDB Atlas connection...');
    console.log('Connection string:', process.env.MONGO_URI?.replace(/:[^:]*@/, ':****@')); // Hide password
    
    await mongoose.connect(process.env.MONGO_URI, { 
      dbName: 'gramconnect',
      serverSelectionTimeoutMS: 5000 
    });
    
    console.log('✅ SUCCESS! MongoDB Atlas connected successfully!');
    console.log('Database:', mongoose.connection.db.databaseName);
    
    await mongoose.connection.close();
    console.log('Connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ CONNECTION FAILED!');
    console.error('Error:', error.message);
    
    if (error.message.includes('authentication')) {
      console.log('\n🔧 Fix: Check username/password in .env file');
      console.log('   Go to Atlas → Database Access → Verify user exists');
    }
    if (error.message.includes('timeout')) {
      console.log('\n🔧 Fix: Check Network Access in Atlas');
      console.log('   Add IP: 0.0.0.0/0 and wait 2 minutes');
    }
    
    process.exit(1);
  }
};

testConnection();
