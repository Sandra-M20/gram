import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import Job from '../src/models/Job.js';
import User from '../src/models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();

    const employer = await User.findOne({ role: 'employer' });
    if (!employer) {
      console.error('No employer found. Run seedUsers first.');
      process.exit(1);
    }

    const jobs = [
      {
        title: 'Panchayat Office Assistant',
        description: 'Assist in daily office operations, document management, and citizen services.',
        category: 'Government',
        company: 'Kerala Panchayat',
        pay: 18000,
        skills: ['MS Office', 'Malayalam Typing', 'Communication'],
        ward: 'Ward 1',
        employer: employer._id
      },
      {
        title: 'Waste Collection Driver',
        description: 'Drive waste collection vehicle and manage daily pickup routes.',
        category: 'Sanitation',
        company: 'Clean Kerala Mission',
        pay: 22000,
        skills: ['Driving License', 'Route Knowledge'],
        ward: 'Ward 2',
        employer: employer._id
      },
      {
        title: 'IT Support Technician',
        description: 'Maintain computers, network, and digital infrastructure for panchayat office.',
        category: 'Technology',
        company: 'Kerala Panchayat',
        pay: 25000,
        skills: ['Computer Hardware', 'Networking', 'Windows/Linux'],
        ward: 'Ward 3',
        employer: employer._id
      },
      {
        title: 'Community Health Worker',
        description: 'Conduct health awareness programs and assist in vaccination drives.',
        category: 'Healthcare',
        company: 'Kerala Health Services',
        pay: 20000,
        skills: ['Healthcare Knowledge', 'Communication', 'Malayalam'],
        ward: 'Ward 4',
        employer: employer._id
      },
      {
        title: 'Agriculture Extension Officer',
        description: 'Provide guidance to farmers on modern farming techniques and government schemes.',
        category: 'Agriculture',
        company: 'Kerala Agriculture Department',
        pay: 28000,
        skills: ['Agriculture Knowledge', 'Field Work', 'Scheme Awareness'],
        ward: 'Ward 5',
        employer: employer._id
      }
    ];

    await Job.deleteMany({ employer: employer._id });
    const created = await Job.insertMany(jobs);

    console.log(`Seeded ${created.length} jobs for employer ${employer.name}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
