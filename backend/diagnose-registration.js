import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import readline from 'readline';

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function diagnoseRegistration() {
  try {
    console.log('🔍 Registration Diagnostic Tool\n');
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'gramconnect' });
    console.log('✅ Connected!\n');

    // Ask for the phone number they're trying to register
    const phoneToCheck = await question('📱 Enter the phone number you\'re trying to register: ');
    const emailToCheck = await question('📧 Enter the email (or press Enter to skip): ');

    console.log('\n🔎 Searching database...\n');

    // Check for phone
    const userByPhone = await User.findOne({ phone: phoneToCheck });
    if (userByPhone) {
      console.log('❌ FOUND USER WITH THIS PHONE NUMBER:');
      console.log('   ID:', userByPhone._id);
      console.log('   Name:', userByPhone.name);
      console.log('   Phone:', userByPhone.phone);
      console.log('   Email:', userByPhone.email || 'N/A');
      console.log('   Role:', userByPhone.role);
      console.log('   Created:', userByPhone.createdAt);
      console.log('   Updated:', userByPhone.updatedAt);
      console.log('\n⚠️  This is why registration is failing!\n');
      
      const deleteChoice = await question('Do you want to DELETE this user? (yes/no): ');
      if (deleteChoice.toLowerCase() === 'yes') {
        await User.deleteOne({ _id: userByPhone._id });
        console.log('✅ User deleted! You can now register with this phone number.\n');
      }
    } else {
      console.log('✅ Phone number is AVAILABLE - No user found with this phone\n');
    }

    // Check for email if provided
    if (emailToCheck && emailToCheck.trim() !== '') {
      const userByEmail = await User.findOne({ email: emailToCheck });
      if (userByEmail) {
        console.log('❌ FOUND USER WITH THIS EMAIL:');
        console.log('   ID:', userByEmail._id);
        console.log('   Name:', userByEmail.name);
        console.log('   Phone:', userByEmail.phone);
        console.log('   Email:', userByEmail.email);
        console.log('   Role:', userByEmail.role);
        console.log('   Created:', userByEmail.createdAt);
        console.log('\n⚠️  This email is already registered!\n');
        
        const deleteChoice = await question('Do you want to DELETE this user? (yes/no): ');
        if (deleteChoice.toLowerCase() === 'yes') {
          await User.deleteOne({ _id: userByEmail._id });
          console.log('✅ User deleted! You can now register with this email.\n');
        }
      } else {
        console.log('✅ Email is AVAILABLE - No user found with this email\n');
      }
    }

    // Show all users for reference
    console.log('📋 ALL USERS IN DATABASE:\n');
    const allUsers = await User.find({}).select('-password').sort({ createdAt: -1 });
    
    if (allUsers.length === 0) {
      console.log('   (No users found)\n');
    } else {
      allUsers.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name}`);
        console.log(`   Phone: ${user.phone}`);
        console.log(`   Email: ${user.email || 'N/A'}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   ID: ${user._id}`);
        console.log('');
      });
    }

    // Additional checks
    console.log('🔍 ADDITIONAL CHECKS:\n');
    
    // Check for partial matches
    const partialPhoneMatch = await User.find({ 
      phone: { $regex: phoneToCheck.slice(-4), $options: 'i' } 
    });
    
    if (partialPhoneMatch.length > 0) {
      console.log(`⚠️  Found ${partialPhoneMatch.length} user(s) with similar phone numbers:`);
      partialPhoneMatch.forEach(u => {
        console.log(`   - ${u.name}: ${u.phone}`);
      });
      console.log('');
    }

    // Check database indexes
    const indexes = await User.collection.getIndexes();
    console.log('📊 Database Indexes:');
    Object.keys(indexes).forEach(key => {
      console.log(`   - ${key}:`, JSON.stringify(indexes[key]));
    });
    console.log('');

    // Test registration with this data
    console.log('🧪 TESTING REGISTRATION WITH YOUR DATA:\n');
    const testName = await question('Enter name for test: ');
    const testPassword = await question('Enter password for test: ');
    
    try {
      const testUser = await User.create({
        name: testName,
        phone: phoneToCheck,
        email: emailToCheck || undefined,
        password: testPassword,
        role: 'citizen'
      });
      
      console.log('\n✅ SUCCESS! User registered:');
      console.log('   ID:', testUser._id);
      console.log('   Name:', testUser.name);
      console.log('   Phone:', testUser.phone);
      console.log('\n🎉 Registration is working! The issue might be in your frontend.\n');
      
    } catch (error) {
      console.log('\n❌ REGISTRATION FAILED:');
      console.log('   Error:', error.message);
      console.log('   Code:', error.code);
      
      if (error.code === 11000) {
        console.log('\n⚠️  DUPLICATE KEY ERROR!');
        console.log('   This means the phone or email is already in the database.');
        console.log('   Duplicate field:', JSON.stringify(error.keyPattern));
        console.log('   Duplicate value:', JSON.stringify(error.keyValue));
      }
      console.log('');
    }

    await mongoose.connection.close();
    rl.close();
    console.log('✅ Diagnostic complete!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

diagnoseRegistration();
