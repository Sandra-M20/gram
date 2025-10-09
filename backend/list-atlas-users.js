import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './src/models/User.js';

dotenv.config();

(async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected!\n');
    
    const users = await User.find({});
    console.log(`Total users: ${users.length}\n`);
    
    users.forEach((user, i) => {
      console.log(`${i + 1}. ${user.name}`);
      console.log(`   Phone: ${user.phone}`);
      console.log(`   Email: ${user.email || 'N/A'}`);
      console.log(`   Role: ${user.role}`);
      console.log('');
    });
    
    // Check for partial matches
    const phoneMatch = await User.findOne({ phone: { $regex: '7034608321' } });
    const emailMatch = await User.findOne({ email: { $regex: 'sandra' } });
    
    if (phoneMatch) console.log('⚠️ Found phone match:', phoneMatch.phone);
    if (emailMatch) console.log('⚠️ Found email match:', emailMatch.email);
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
