import { Router } from 'express';
import BuildingPermit from '../models/BuildingPermit.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// Citizen submits permit
router.post('/', auth, requireRole('citizen'), async (req, res) => {
  try {
    const permit = await BuildingPermit.create({ ...req.body, applicant: req.user._id });
    res.status(201).json(permit);
  } catch (error) {
    console.error('Create permit error:', error);
    res.status(500).json({ message: error.message || 'Failed to create permit' });
  }
});

// List permits - citizen sees own, officer/admin sees all
router.get('/', auth, async (req, res) => {
  try {
    const filter = ['officer', 'admin'].includes(req.user.role) ? {} : { applicant: req.user._id };
    const permits = await BuildingPermit.find(filter).populate('applicant', 'name phone').sort({ createdAt: -1 });
    res.json(permits);
  } catch (error) {
    console.error('Get permits error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch permits' });
  }
});

// Update status - officer/admin
router.put('/:id/status', auth, requireRole('officer', 'admin'), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const permit = await BuildingPermit.findByIdAndUpdate(
      req.params.id,
      { status, notes },
      { new: true }
    );
    if (!permit) {
      return res.status(404).json({ message: 'Permit not found' });
    }
    res.json(permit);
  } catch (error) {
    console.error('Update permit status error:', error);
    res.status(500).json({ message: error.message || 'Failed to update permit status' });
  }
});

export default router;
