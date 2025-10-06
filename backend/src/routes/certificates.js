import express from 'express';
import Certificate from '../models/Certificate.js';
import { protect, authorize } from '../middleware/auth.js';
import { analyzeDocument } from '../services/aiService.js';
import { notifyCertificateApproval, createNotification } from '../services/notificationService.js';

const router = express.Router();

// Get all certificates
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    
    if (req.user.role === 'citizen') {
      filter.applicant = req.user._id;
    }

    const { status, certificateType } = req.query;
    if (status) filter.status = status;
    if (certificateType) filter.certificateType = certificateType;

    const certificates = await Certificate.find(filter)
      .populate('applicant', 'name phone email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single certificate
router.get('/:id', protect, async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('applicant', 'name phone email')
      .populate('reviewedBy', 'name');

    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    // Check authorization
    if (req.user.role === 'citizen' && certificate.applicant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(certificate);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Apply for certificate
router.post('/', protect, async (req, res) => {
  try {
    const certificateData = {
      ...req.body,
      applicant: req.user._id
    };

    // AI document verification
    if (req.body.documents && req.body.documents.length > 0) {
      const documentText = req.body.documents.map(d => d.name).join(', ');
      certificateData.aiVerificationStatus = await analyzeDocument(documentText);
    }

    const certificate = await Certificate.create(certificateData);

    // Notify officers
    await createNotification(
      null,
      'New Certificate Application',
      `${req.user.name} applied for ${req.body.certificateType} certificate`,
      'info',
      { relatedTo: { model: 'Certificate', id: certificate._id } }
    );

    res.status(201).json(certificate);
  } catch (error) {
    res.status(400).json({ message: 'Application failed', error: error.message });
  }
});

// Update certificate status
router.put('/:id/status', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { status, rejectionReason, certificateNumber, validUntil } = req.body;

    const certificate = await Certificate.findById(req.params.id).populate('applicant');
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    certificate.status = status;
    certificate.reviewedBy = req.user._id;

    if (status === 'rejected' && rejectionReason) {
      certificate.rejectionReason = rejectionReason;
    }

    if (status === 'issued') {
      certificate.certificateNumber = certificateNumber || `CERT${Date.now()}`;
      certificate.issuedDate = new Date();
      certificate.validUntil = validUntil || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
      
      // Notify applicant
      await notifyCertificateApproval(certificate, certificate.applicant);
    } else {
      await createNotification(
        certificate.applicant._id,
        'Certificate Status Updated',
        `Your ${certificate.certificateType} certificate is now: ${status}`,
        'info',
        { relatedTo: { model: 'Certificate', id: certificate._id } }
      );
    }

    await certificate.save();
    res.json(certificate);
  } catch (error) {
    res.status(400).json({ message: 'Update failed', error: error.message });
  }
});

// Verify documents
router.put('/:id/verify-documents', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { documentIndex, verified } = req.body;

    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    if (certificate.documents[documentIndex]) {
      certificate.documents[documentIndex].verified = verified;
      await certificate.save();
    }

    res.json(certificate);
  } catch (error) {
    res.status(400).json({ message: 'Verification failed', error: error.message });
  }
});

// Get certificate analytics
router.get('/analytics/summary', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const total = await Certificate.countDocuments();
    const byType = await Certificate.aggregate([
      { $group: { _id: '$certificateType', count: { $sum: 1 } } }
    ]);
    const byStatus = await Certificate.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const pending = await Certificate.countDocuments({ status: { $in: ['submitted', 'under_review'] } });

    res.json({ total, byType, byStatus, pending });
  } catch (error) {
    res.status(500).json({ message: 'Analytics failed', error: error.message });
  }
});

export default router;
