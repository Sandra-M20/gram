const mongoose = require('./config/db');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

(async () => {
  try {
    // 1. Check if user exists
    const user = await User.findOne({ phone: '9000000002' });
    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('✅ User found:', {
      name: user.name,
      phone: user.phone,
      role: user.role
    });

    // 2. Check password hashing
    console.log('Password is hashed:', user.password.startsWith('$2a$'));
    
    // 3. Test password match
    const isMatch = await bcrypt.compare('Officer@123', user.password);
    console.log('Password matches:', isMatch);

    // 4. If password isn't hashed, this will hash it
    if (!user.password.startsWith('$2a$')) {
      console.log('Hashing password...');
      user.password = await bcrypt.hash('Officer@123', 10);
      await user.save();
      console.log('Password hashed successfully');
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    mongoose.disconnect();
  }
})();
