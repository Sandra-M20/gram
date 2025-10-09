import { Router } from 'express';
import BuildingPermit from '../models/BuildingPermit.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// Citizen submits permit
router.post('/', auth, requireRole('citizen'), async (req, res) => {
  const permit = await BuildingPermit.create({ ...req.body, applicant: req.user._id });
  res.status(201).json(permit);
});

// List permits - citizen sees own, officer/admin sees all
router.get('/', auth, async (req, res) => {
  const filter = ['officer', 'admin'].includes(req.user.role) ? {} : { applicant: req.user._id };
  const permits = await BuildingPermit.find(filter).populate('applicant', 'name phone').sort({ createdAt: -1 });
  res.json(permits);
});

// Update status - officer/admin
router.put('/:id/status', auth, requireRole('officer', 'admin'), async (req, res) => {
  const { status, notes } = req.body;
  const permit = await BuildingPermit.findByIdAndUpdate(
    req.params.id,
    { status, notes },
    { new: true }
  );
  res.json(permit);
});

export default router;
