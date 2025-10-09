import { Router } from 'express';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/jobs
router.get('/', async (req, res) => {
  const { q, category, ward } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (ward) filter.ward = ward;
  if (q) filter.title = { $regex: q, $options: 'i' };
  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.json(jobs);
});

// POST /api/jobs (employer or officer or admin)
router.post('/', auth, requireRole('employer', 'officer', 'admin'), async (req, res) => {
  const job = await Job.create({ ...req.body, employer: req.user._id });
  res.status(201).json(job);
});

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Not found' });
  res.json(job);
});

// PUT /api/jobs/:id
router.put('/:id', auth, requireRole('employer', 'officer', 'admin'), async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(job);
});

// DELETE /api/jobs/:id
router.delete('/:id', auth, requireRole('employer', 'officer', 'admin'), async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// POST /api/jobs/:id/apply (citizen)
router.post('/:id/apply', auth, requireRole('citizen'), async (req, res) => {
  const existing = await Application.findOne({ job: req.params.id, seeker: req.user._id });
  if (existing) return res.status(400).json({ message: 'Already applied' });
  const app = await Application.create({ job: req.params.id, seeker: req.user._id, ...req.body });
  res.status(201).json(app);
});

// GET /api/jobs/:id/applications (employer/officer/admin)
router.get('/:id/applications', auth, requireRole('employer', 'officer', 'admin'), async (req, res) => {
  const apps = await Application.find({ job: req.params.id }).populate('seeker', 'name phone');
  res.json(apps);
});

export default router;
