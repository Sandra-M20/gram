import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import { connectDB } from './src/config/db.js';

dotenv.config();

const testEmployer = async () => {
  try {
    await connectDB();
    
    console.log('🔍 Checking employer user...\n');
    
    // Find employer
    const employer = await User.findOne({ phone: '9000000004' });
    
    if (!employer) {
      console.log('❌ Employer user NOT FOUND!');
      console.log('Creating employer user...');
      
      const newEmployer = await User.create({
        name: 'Employer Nair',
        phone: '9000000004',
        password: 'Employer@123',
        role: 'employer'
      });
      
      console.log('✅ Employer created:', {
        id: newEmployer._id,
        name: newEmployer.name,
        phone: newEmployer.phone,
        role: newEmployer.role
      });
    } else {
      console.log('✅ Employer user found:');
      console.log('   Name:', employer.name);
      console.log('   Phone:', employer.phone);
      console.log('   Role:', employer.role);
      console.log('   Password hash:', employer.password.substring(0, 20) + '...');
      
      // Test password
      console.log('\n🔐 Testing password "Employer@123"...');
      const isMatch = await employer.comparePassword('Employer@123');
      
      if (isMatch) {
        console.log('✅ Password matches! Login should work.');
      } else {
        console.log('❌ Password does NOT match!');
        console.log('🔧 Resetting password to "Employer@123"...');
        
        employer.password = 'Employer@123';
        await employer.save();
        
        console.log('✅ Password reset complete!');
      }
    }
    
    await mongoose.disconnect();
    console.log('\n✅ Test complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testEmployer();
