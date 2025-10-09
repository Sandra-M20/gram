import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();
    
    const email = 'sandra2002@123';
    const phone = '7034608321';
    
    const userByEmail = await User.findOne({ email });
    const userByPhone = await User.findOne({ phone });
    
    console.log('Checking email:', email);
    if (userByEmail) {
      console.log('✅ User with this email exists:');
      console.log('   Name:', userByEmail.name);
      console.log('   Phone:', userByEmail.phone);
      console.log('   Email:', userByEmail.email);
      console.log('\nDeleting...');
      await User.deleteOne({ email });
      console.log('✅ Deleted!');
    } else {
      console.log('❌ No user with this email');
    }
    
    console.log('\nChecking phone:', phone);
    if (userByPhone) {
      console.log('✅ User with this phone exists:');
      console.log('   Name:', userByPhone.name);
      console.log('   Email:', userByPhone.email);
      console.log('\nDeleting...');
      await User.deleteOne({ phone });
      console.log('✅ Deleted!');
    } else {
      console.log('❌ No user with this phone');
    }
    
    console.log('\n✅ You can now register!');
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
