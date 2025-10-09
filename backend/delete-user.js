import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

(async () => {
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function deleteUser() {
  try {
    console.log('🔍 Connecting to MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'gramconnect' });
    console.log('✅ Connected!\n');

    console.log('Choose an option:');
    console.log('1. Delete user by phone number');
    console.log('2. Delete user by email');
    console.log('3. View all users');
    console.log('4. Delete ALL test users (keeps only seeded users)');
    console.log('5. Exit\n');

    const choice = await question('Enter your choice (1-5): ');

    switch (choice) {
      case '1': {
        const phone = await question('Enter phone number to delete: ');
        const user = await User.findOne({ phone });
        
        if (!user) {
          console.log(`❌ No user found with phone: ${phone}`);
        } else {
          console.log(`\n📋 Found user:`);
          console.log(`   Name: ${user.name}`);
          console.log(`   Phone: ${user.phone}`);
          console.log(`   Email: ${user.email || 'N/A'}`);
          console.log(`   Role: ${user.role}`);
          
          const confirm = await question('\n⚠️  Delete this user? (yes/no): ');
          if (confirm.toLowerCase() === 'yes') {
            await User.deleteOne({ phone });
            console.log('✅ User deleted successfully!');
          } else {
            console.log('❌ Deletion cancelled.');
          }
        }
        break;
      }

      case '2': {
        const email = await question('Enter email to delete: ');
        const user = await User.findOne({ email });
        
        if (!user) {
          console.log(`❌ No user found with email: ${email}`);
        } else {
          console.log(`\n📋 Found user:`);
          console.log(`   Name: ${user.name}`);
          console.log(`   Phone: ${user.phone}`);
          console.log(`   Email: ${user.email}`);
          console.log(`   Role: ${user.role}`);
          
          const confirm = await question('\n⚠️  Delete this user? (yes/no): ');
          if (confirm.toLowerCase() === 'yes') {
            await User.deleteOne({ email });
            console.log('✅ User deleted successfully!');
          } else {
            console.log('❌ Deletion cancelled.');
          }
        }
        break;
      }

      case '3': {
        const users = await User.find({}).select('-password');
        console.log(`\n📋 All Users (${users.length}):\n`);
        users.forEach((user, index) => {
          console.log(`${index + 1}. ${user.name} (${user.phone}) - ${user.role}`);
        });
        break;
      }

      case '4': {
        // Keep only the seeded users (first 4)
        const seededPhones = ['9000000001', '9000000002', '9000000003', '9000000004'];
        const testUsers = await User.find({ phone: { $nin: seededPhones } });
        
        console.log(`\n⚠️  Found ${testUsers.length} test user(s) to delete:`);
        testUsers.forEach(user => {
          console.log(`   - ${user.name} (${user.phone})`);
        });
        
        const confirm = await question('\n⚠️  Delete all test users? (yes/no): ');
        if (confirm.toLowerCase() === 'yes') {
          const result = await User.deleteMany({ phone: { $nin: seededPhones } });
          console.log(`✅ Deleted ${result.deletedCount} test user(s)!`);
        } else {
          console.log('❌ Deletion cancelled.');
        }
        break;
      }

      case '5':
        console.log('👋 Goodbye!');
        break;

      default:
        console.log('❌ Invalid choice!');
    }

    await mongoose.connection.close();
    rl.close();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

deleteUser();
