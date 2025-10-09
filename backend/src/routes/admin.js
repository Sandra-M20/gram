import { Router } from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Complaint from '../models/Complaint.js';
import BuildingPermit from '../models/BuildingPermit.js';
import WasteRequest from '../models/WasteRequest.js';
import WasteBin from '../models/WasteBin.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/summary', auth, requireRole('admin'), async (req, res) => {
  const [users, jobs, complaints, permits, wasteRequests, bins] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Complaint.countDocuments(),
    BuildingPermit.countDocuments(),
    WasteRequest.countDocuments(),
    WasteBin.countDocuments(),
  ]);
  res.json({ users, jobs, complaints, permits, wasteRequests, bins });
});

router.get('/users', auth, requireRole('admin'), async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

export default router;
