import express from 'express';
import Calamity from '../models/Calamity.js';
import { protect, authorize } from '../middleware/auth.js';
import { summarizeText } from '../services/aiService.js';
import { createNotification } from '../services/notificationService.js';

const router = express.Router();

// Get all calamities (with filters)
router.get('/', protect, async (req, res) => {
  try {
    const { status, type, ward } = req.query;
    const filter = {};

    if (req.user.role === 'citizen') {
      filter.reportedBy = req.user._id;
    }

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (ward) filter['location.ward'] = ward;

    const calamities = await Calamity.find(filter)
      .populate('reportedBy', 'name phone')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });

    res.json(calamities);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Report new calamity
router.post('/', protect, async (req, res) => {
  try {
    const calamityData = {
      ...req.body,
      reportedBy: req.user._id
    };

    // Generate AI summary
    if (req.body.description) {
      calamityData.aiSummary = await summarizeText(req.body.description, 150);
    }

    const calamity = await Calamity.create(calamityData);

    // Notify officers
    await createNotification(
      null, // Will be sent to all officers
      'New Calamity Reported',
      `${req.body.type} reported in ${req.body.location.ward}`,
      'calamity',
      { relatedTo: { model: 'Calamity', id: calamity._id }, priority: 'urgent' }
    );

    res.status(201).json(calamity);
  } catch (error) {
    res.status(400).json({ message: 'Failed to report calamity', error: error.message });
  }
});

// Update calamity status
router.put('/:id/status', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { status, reliefAmount, note } = req.body;

    const calamity = await Calamity.findById(req.params.id).populate('reportedBy');
    if (!calamity) {
      return res.status(404).json({ message: 'Calamity not found' });
    }

    calamity.status = status || calamity.status;
    if (reliefAmount) calamity.reliefAmount = reliefAmount;
    if (note) {
      calamity.notes.push({
        text: note,
        addedBy: req.user._id
      });
    }

    await calamity.save();

    // Notify reporter
    await createNotification(
      calamity.reportedBy._id,
      'Calamity Report Updated',
      `Your calamity report status: ${status}`,
      'calamity',
      { relatedTo: { model: 'Calamity', id: calamity._id } }
    );

    res.json(calamity);
  } catch (error) {
    res.status(400).json({ message: 'Update failed', error: error.message });
  }
});

// Assign calamity to officer
router.put('/:id/assign', protect, authorize('admin'), async (req, res) => {
  try {
    const calamity = await Calamity.findByIdAndUpdate(
      req.params.id,
      { assignedTo: req.body.officerId },
      { new: true }
    );

    if (!calamity) {
      return res.status(404).json({ message: 'Calamity not found' });
    }

    await createNotification(
      req.body.officerId,
      'Calamity Assigned',
      `You have been assigned a ${calamity.type} case`,
      'calamity',
      { relatedTo: { model: 'Calamity', id: calamity._id }, priority: 'high' }
    );

    res.json(calamity);
  } catch (error) {
    res.status(400).json({ message: 'Assignment failed', error: error.message });
  }
});

// Get calamity analytics
router.get('/analytics/summary', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const totalReports = await Calamity.countDocuments();
    const byType = await Calamity.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const byStatus = await Calamity.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const totalDamage = await Calamity.aggregate([
      { $group: { _id: null, total: { $sum: '$estimatedDamage' } } }
    ]);

    res.json({
      totalReports,
      byType,
      byStatus,
      totalDamage: totalDamage[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Analytics failed', error: error.message });
  }
});

export default router;
