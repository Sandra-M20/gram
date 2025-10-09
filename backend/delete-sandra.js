import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './src/models/User.js';

dotenv.config();

(async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected!\n');
    
    // Find and delete Sandra
    const phone = '7034608321';
    const email = 'sandra2002@123';
    
    const user = await User.findOne({ 
      $or: [{ phone }, { email }] 
    });
    
    if (user) {
      console.log('Found user:');
      console.log('  Name:', user.name);
      console.log('  Phone:', user.phone);
      console.log('  Email:', user.email);
      console.log('\nDeleting...');
      
      await User.deleteOne({ _id: user._id });
      console.log('✅ User deleted successfully!');
      console.log('\nYou can now register with this phone/email.');
    } else {
      console.log('❌ No user found with phone:', phone, 'or email:', email);
    }
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
