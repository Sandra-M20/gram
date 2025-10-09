import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();
    
    const users = await User.find({}).select('name phone email role');
    
    console.log(`\n📋 Total users in database: ${users.length}\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name}`);
      console.log(`   Phone: ${user.phone}`);
      console.log(`   Email: ${user.email || 'N/A'}`);
      console.log(`   Role: ${user.role}`);
      console.log('');
    });
    
    // Check specifically for the phone/email in question
    const sandra = await User.findOne({ 
      $or: [
        { phone: '7034608321' },
        { email: 'sandra2002@123' },
        { name: 'Sandra Mohan' }
      ]
    });
    
    if (sandra) {
      console.log('⚠️  Found Sandra Mohan in database!');
      console.log('   Deleting...');
      await User.deleteOne({ _id: sandra._id });
      console.log('✅ Deleted! You can now register.');
    } else {
      console.log('ℹ️  Sandra Mohan not found in database.');
    }
    
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
