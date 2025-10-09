import { Router } from 'express';
import Complaint from '../models/Complaint.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// Create complaint (citizen)
router.post('/', auth, requireRole('citizen'), async (req, res) => {
  const complaint = await Complaint.create({ ...req.body, citizen: req.user._id });
  res.status(201).json(complaint);
});

// List complaints
router.get('/', auth, async (req, res) => {
  let filter = {};
  if (req.user.role === 'citizen') filter = { citizen: req.user._id };
  if (req.user.role === 'officer') filter = { $or: [{ assignedTo: req.user._id }, { status: 'open' }] };
  const complaints = await Complaint.find(filter)
    .populate('citizen', 'name phone')
    .populate('assignedTo', 'name')
    .sort({ createdAt: -1 });
  res.json(complaints);
});

// Assign complaint (officer/admin)
router.put('/:id/assign', auth, requireRole('officer', 'admin'), async (req, res) => {
  const { assignedTo } = req.body;
  const updated = await Complaint.findByIdAndUpdate(req.params.id, { assignedTo, status: 'in_progress' }, { new: true });
  res.json(updated);
});

// Update status (officer/admin)
router.put('/:id/status', auth, requireRole('officer', 'admin'), async (req, res) => {
  const { status } = req.body;
  const updated = await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json(updated);
});

// Simple analytics
router.get('/analytics/summary', auth, requireRole('officer', 'admin'), async (req, res) => {
  const total = await Complaint.countDocuments();
  const open = await Complaint.countDocuments({ status: 'open' });
  const resolved = await Complaint.countDocuments({ status: 'resolved' });
  res.json({ total, open, resolved });
});

export default router;
