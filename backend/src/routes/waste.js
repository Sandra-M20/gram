import { Router } from 'express';
import { WastePickup, WasteBin } from '../models/Waste.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// Citizen schedules pickup
router.post('/pickups', auth, requireRole('citizen'), async (req, res) => {
  const pickup = await WastePickup.create({ ...req.body, citizen: req.user.id });
  res.status(201).json(pickup);
});

// List pickups - citizen own, officer/admin all
router.get('/pickups', auth, async (req, res) => {
  const filter = ['officer', 'admin'].includes(req.user.role) ? {} : { citizen: req.user.id };
  const list = await WastePickup.find(filter).populate('citizen', 'name phone').sort({ date: -1 });
  res.json(list);
});

// Update pickup status - officer/admin
router.put('/pickups/:id', auth, requireRole('officer', 'admin'), async (req, res) => {
  const updated = await WastePickup.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

// Bins CRUD - officer/admin
router.post('/bins', auth, requireRole('officer', 'admin'), async (req, res) => {
  const bin = await WasteBin.create(req.body);
  res.status(201).json(bin);
});
router.get('/bins', auth, async (req, res) => {
  const bins = await WasteBin.find().sort({ createdAt: -1 });
  res.json(bins);
});
router.put('/bins/:id', auth, requireRole('officer', 'admin'), async (req, res) => {
  const updated = await WasteBin.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});
router.delete('/bins/:id', auth, requireRole('officer', 'admin'), async (req, res) => {
  await WasteBin.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Analytics
router.get('/analytics/summary', auth, requireRole('officer', 'admin'), async (req, res) => {
  const totalPickups = await WastePickup.countDocuments();
  const totalBins = await WasteBin.countDocuments();
  res.json({ totalPickups, totalBins });
});

export default router;
