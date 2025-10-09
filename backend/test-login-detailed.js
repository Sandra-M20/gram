import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

(async () => {
  try {
    await connectDB();
    
    const testCases = [
      { phone: '9000000001', password: 'Admin@123', expectedRole: 'admin' },
      { phone: '9000000002', password: 'Officer@123', expectedRole: 'officer' },
      { phone: '9000000003', password: 'Citizen@123', expectedRole: 'citizen' },
      { phone: '9000000004', password: 'Employer@123', expectedRole: 'employer' }
    ];
    
    console.log('\n=== Testing Login for All Users ===\n');
    
    for (const testCase of testCases) {
      console.log(`\n--- Testing ${testCase.expectedRole.toUpperCase()} ---`);
      console.log(`Phone: ${testCase.phone}`);
      console.log(`Password: ${testCase.password}`);
      
      const user = await User.findOne({ phone: testCase.phone });
      
      if (!user) {
        console.log('❌ User NOT FOUND in database');
        continue;
      }
      
      console.log(`✅ User found: ${user.name} (${user.role})`);
      console.log(`   Stored hash: ${user.password.substring(0, 20)}...`);
      
      const isMatch = await bcrypt.compare(testCase.password, user.password);
      console.log(`   Password match: ${isMatch ? '✅ YES' : '❌ NO'}`);
      
      const isMatch2 = await user.comparePassword(testCase.password);
      console.log(`   Model method: ${isMatch2 ? '✅ YES' : '❌ NO'}`);
    }
    
    console.log('\n=== Test Complete ===\n');
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
})();
