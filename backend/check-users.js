import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

async function checkUsers() {
  try {
    console.log('🔍 Connecting to MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'gramconnect' });
    console.log('✅ Connected!\n');

    // Get all users
    console.log('📋 All Users in Database:\n');
    const users = await User.find({}).select('-password');
    
    if (users.length === 0) {
      console.log('❌ No users found in database!');
    } else {
      console.log(`Found ${users.length} user(s):\n`);
      users.forEach((user, index) => {
        console.log(`${index + 1}. ID: ${user._id}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Phone: ${user.phone}`);
        console.log(`   Email: ${user.email || 'N/A'}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Created: ${user.createdAt}`);
        console.log('');
      });
    }

    // Check for specific phone
    console.log('\n🔎 Checking specific phone numbers...');
    const testPhones = ['9876543210', '9999999999', '1234567890'];
    
    for (const phone of testPhones) {
      const user = await User.findOne({ phone });
      if (user) {
        console.log(`✅ Found user with phone ${phone}:`);
        console.log(`   Name: ${user.name}, Role: ${user.role}`);
      }
    }

    // Count by role
    console.log('\n📊 User Statistics:');
    const citizens = await User.countDocuments({ role: 'citizen' });
    const officers = await User.countDocuments({ role: 'officer' });
    const admins = await User.countDocuments({ role: 'admin' });
    const employers = await User.countDocuments({ role: 'employer' });
    
    console.log(`   Citizens: ${citizens}`);
    console.log(`   Officers: ${officers}`);
    console.log(`   Admins: ${admins}`);
    console.log(`   Employers: ${employers}`);
    console.log(`   Total: ${citizens + officers + admins + employers}`);

    await mongoose.connection.close();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkUsers();
