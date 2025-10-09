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
      console.log('✅ User exists:');
      console.log('   Name:', user.name);
      console.log('   Phone:', user.phone);
      console.log('   Email:', user.email);
      console.log('   Role:', user.role);
      console.log('\nDeleting user...');
      await User.deleteOne({ phone });
      console.log('✅ User deleted! You can now register with this phone number.');
    } else {
      console.log('❌ No user found with phone:', phone);
      console.log('Try registering with a different phone number.');
    }
    
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
