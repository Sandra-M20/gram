import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();
    
    const phone = '7034608321';
    const user = await User.findOne({ phone });
    
    if (user) {
      console.log('Found user:', user.name, user.phone);
      await User.deleteOne({ phone });
      console.log('✅ User deleted successfully!');
    } else {
      console.log('❌ User not found');
    }
    
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
