import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();
    
    const phone = '9000000001';
    const password = 'Admin@123';
    
    const user = await User.findOne({ phone });
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }
    
    console.log('User found:', { name: user.name, role: user.role });
    console.log('Stored password hash:', user.password);
    console.log('Testing password:', password);
    
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match result:', isMatch);
    
    const isMatch2 = await user.comparePassword(password);
    console.log('Using model method:', isMatch2);
    
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
