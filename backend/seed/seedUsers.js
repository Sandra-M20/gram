import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();

    const users = [
      { name: 'Admin User', phone: '9000000001', email: 'admin@example.com', password: 'Admin@123', role: 'admin' },
      { name: 'Officer Kumar', phone: '9000000002', email: 'officer@example.com', password: 'Officer@123', role: 'officer' },
      { name: 'Citizen Maya', phone: '9000000003', email: 'citizen@example.com', password: 'Citizen@123', role: 'citizen' },
      { name: 'Employer Nair', phone: '9000000004', email: 'employer@example.com', password: 'Employer@123', role: 'employer' },
    ];

    await User.deleteMany({ phone: { $in: users.map(u => u.phone) } });
    
    // Use create() instead of insertMany() to trigger password hashing
    const created = [];
    for (const userData of users) {
      const user = await User.create(userData);
      created.push(user);
    }

    console.log('Seeded users:', created.map(u => ({ id: u._id.toString(), name: u.name, role: u.role, phone: u.phone })));
    await mongoose.disconnect();
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
