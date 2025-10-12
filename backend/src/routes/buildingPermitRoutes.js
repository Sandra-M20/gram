import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect, authorize } from '../middleware/auth.js';
import BuildingPermit from '../models/BuildingPermit.js';
import { validatePermitApplication, calculatePermitFee, suggestBuildingCategory } from '../services/permitAIService.js';
import { sendPermitSubmittedNotification, sendPermitStatusUpdateNotification, sendPaymentSuccessNotification } from '../services/permitNotificationService.js';
import { createPaymentOrder, verifyPaymentSignature, getPaymentDetails, processMockPayment } from '../services/paymentService.js';
import { generatePermitCertificate } from '../services/certificateService.js';

const router = express.Router();

// Configure multer for document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/permits/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'permit-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF and image files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

/**
 * @route   POST /api/building-permits
 * @desc    Submit new permit application
 * @access  Public/Private
 */
router.post('/',
  // Multer error-handling wrapper so file validation errors return 400 instead of 500
  (req, res, next) => {
    upload.array('documents', 10)(req, res, (err) => {
      if (err) {
        console.error('Permit upload error:', err);
        const message = err.message?.includes('Only PDF and image files')
          ? 'Only PDF and image files are allowed (max 5MB each)'
          : err.message || 'Upload failed';
        return res.status(400).json({ success: false, message });
      }
      next();
    });
  },
  async (req, res) => {
  try {
    const {
      applicantName,
      phone,
      email,
      address,
      ward,
      buildingType,
      area,
      purpose,
      location
    } = req.body;

    // Validation
    if (!applicantName || !phone || !address || !ward || !buildingType || !area || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Handle uploaded documents
    const documents = req.files ? req.files.map(file => ({
      name: file.originalname,
      path: `/uploads/permits/${file.filename}`,
      type: file.mimetype,
      uploadedAt: new Date()
    })) : [];

    // Parse location if provided
    let locationData = null;
    if (location) {
      try {
        locationData = typeof location === 'string' ? JSON.parse(location) : location;
      } catch (error) {
        console.error('Location parse error:', error);
      }
    }

    // Calculate permit fee
    const feeCalculation = calculatePermitFee(buildingType, area);

    // Create permit application
    const permit = await BuildingPermit.create({
      applicantName,
      phone,
      email,
      address,
      ward,
      buildingType,
      area,
      purpose,
      documents,
      location: locationData,
      applicant: req.user ? req.user._id : null,
      payment: {
        amount: feeCalculation.total,
        status: 'Pending'
      },
      statusHistory: [{
        status: 'Submitted',
        remarks: 'Application submitted',
        updatedAt: new Date()
      }]
    });

    // AI Validation (async, don't wait)
    validatePermitApplication({
      buildingType,
      area,
      purpose,
      ward,
      documents
    }).then(validation => {
      permit.aiValidation = validation;
      permit.save();
    }).catch(err => console.error('AI validation failed:', err));

    // Send notifications
    const notificationResults = await sendPermitSubmittedNotification(permit);
    permit.notificationsSent = {
      email: notificationResults.email.success,
      sms: notificationResults.sms.success,
      push: notificationResults.push.success
    };
    await permit.save();

    // Emit Socket.IO event
    const io = global.io;
    if (io) {
      io.emit('new_permit_application', {
        permit,
        message: `New building permit application in Ward ${ward}`
      });
    }

    res.status(201).json({
      success: true,
      message: `Application submitted successfully. Reference: ${permit.referenceNumber}`,
      data: {
        ...permit.toObject(),
        feeCalculation
      }
    });
  } catch (error) {
    console.error('Create permit error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit application'
    });
  }
});

/**
 * @route   PATCH /api/building-permits/:id/status
 * @desc    Update permit status (Officer/Admin)
 * @access  Private (Officer/Admin)
 */
router.patch('/:id/status', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { status, remarks, assignedOfficer } = req.body;

    const permit = await BuildingPermit.findById(req.params.id);
    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit application not found'
      });
    }

    const oldStatus = permit.status;

    // Update status
    if (status) {
      permit.status = status;
    }

    // Update assigned officer
    if (assignedOfficer) {
      permit.assignedOfficer = assignedOfficer;
    }

    // Update remarks
    if (remarks) {
      permit.remarks = remarks;
    }

    // Add to status history
    permit.statusHistory.push({
      status: status || permit.status,
      remarks: remarks || `Status updated to ${status}`,
      updatedBy: req.user._id,
      updatedAt: new Date()
    });

    // If approved, set payment pending
    if (status === 'Approved') {
      permit.status = 'Payment Pending';
      permit.approvalDate = new Date();
    }

    await permit.save();
    await permit.populate('assignedOfficer applicant', 'name email phone');

    // Send notifications
    if (status && status !== oldStatus) {
      await sendPermitStatusUpdateNotification(permit, oldStatus);
    }

    // Emit Socket.IO event
    const io = global.io;
    if (io) {
      io.emit('permit_status_updated', {
        permit,
        oldStatus,
        newStatus: status
      });
    }

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: permit
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update status'
    });
  }
});

/**
 * @route   POST /api/building-permits/:id/pay
 * @desc    Process payment for approved permit
 * @access  Public
 */
router.post('/:id/pay', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, transactionId } = req.body;

    const permit = await BuildingPermit.findById(req.params.id)
      .populate('assignedOfficer', 'name');

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }

    // If Razorpay payment
    if (razorpay_payment_id) {
      // Verify payment signature
      const isValid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
      
      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid payment signature'
        });
      }

      // Get payment details
      const paymentDetails = await getPaymentDetails(razorpay_payment_id);

      // Update permit
      permit.payment.transactionId = razorpay_payment_id;
      permit.payment.orderId = razorpay_order_id;
      permit.payment.status = 'Success';
      permit.payment.paidAt = new Date();
      permit.status = 'Completed';
    } else {
      // Mock payment for testing
      permit.payment.transactionId = transactionId || `TXN${Date.now()}`;
      permit.payment.status = 'Success';
      permit.payment.paidAt = new Date();
      permit.status = 'Completed';
    }

    await permit.save();

    // Generate certificate
    try {
      const certificateUrl = await generatePermitCertificate(permit);
      permit.certificateUrl = certificateUrl;
      await permit.save();
    } catch (certError) {
      console.error('Certificate generation error:', certError);
      // Continue even if certificate generation fails
    }

    // Send notifications
    await sendPaymentSuccessNotification(permit);

    res.json({
      success: true,
      message: 'Payment successful',
      data: {
        permit,
        certificateUrl: permit.certificateUrl
      }
    });
  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Payment processing failed'
    });
  }
});

/**
 * @route   GET /api/building-permits
 * @desc    Get all permits (with filters)
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const { phone, ward, status, page = 1, limit = 10 } = req.query;

    let query = {};

    // Role-based filtering
    if (req.user.role === 'citizen') {
      query.applicant = req.user._id;
    } else if (req.user.role === 'officer') {
      query.$or = [
        { assignedOfficer: req.user._id },
        { status: 'Submitted' }
      ];
    }

    // Apply filters
    if (phone) query.phone = phone;
    if (ward) query.ward = ward;
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const permits = await BuildingPermit.find(query)
      .populate('applicant', 'name phone email')
      .populate('assignedOfficer', 'name role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BuildingPermit.countDocuments(query);

    res.json({
      success: true,
      count: permits.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: permits
    });
  } catch (error) {
    console.error('Get permits error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch permits'
    });
  }
});

/**
 * @route   GET /api/building-permits/:id
 * @desc    Get single permit
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const permit = await BuildingPermit.findById(req.params.id)
      .populate('applicant', 'name phone email')
      .populate('assignedOfficer', 'name role phone')
      .populate('statusHistory.updatedBy', 'name role');

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }

    res.json({
      success: true,
      data: permit
    });
  } catch (error) {
    console.error('Get permit error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch permit'
    });
  }
});

/**
 * @route   GET /api/building-permits/track/:referenceNumber
 * @desc    Track permit by reference number
 * @access  Public
 */
router.get('/track/:referenceNumber', async (req, res) => {
  try {
    const { referenceNumber } = req.params;
    const { phone } = req.query;

    let query = { referenceNumber };
    if (phone) {
      query.phone = phone;
    }

    const permit = await BuildingPermit.findOne(query)
      .populate('assignedOfficer', 'name role')
      .populate('statusHistory.updatedBy', 'name role');

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found. Please check your reference number and phone number.'
      });
    }

    res.json({
      success: true,
      data: {
        referenceNumber: permit.referenceNumber,
        status: permit.status,
        buildingType: permit.buildingType,
        area: permit.area,
        ward: permit.ward,
        createdAt: permit.createdAt,
        approvalDate: permit.approvalDate,
        completionDate: permit.completionDate,
        processingDays: permit.processingDays,
        payment: permit.payment,
        assignedOfficer: permit.assignedOfficer,
        statusHistory: permit.statusHistory,
        certificateUrl: permit.certificateUrl
      }
    });
  } catch (error) {
    console.error('Track permit error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to track permit'
    });
  }
});

/**
 * @route   POST /api/building-permits/ai/validate
 * @desc    AI validation of permit application
 * @access  Public
 */
router.post('/ai/validate', async (req, res) => {
  try {
    const { buildingType, area, purpose, ward, documents } = req.body;

    const validation = await validatePermitApplication({
      buildingType,
      area,
      purpose,
      ward,
      documents
    });

    const feeCalculation = calculatePermitFee(buildingType, area);
    const categorySuggestion = await suggestBuildingCategory(purpose);

    res.json({
      success: true,
      data: {
        validation,
        feeCalculation,
        categorySuggestion
      }
    });
  } catch (error) {
    console.error('AI validation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Validation failed'
    });
  }
});

/**
 * @route   GET /api/building-permits/analytics/summary
 * @desc    Get permit analytics
 * @access  Private (Officer/Admin)
 */
router.get('/analytics/summary', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const total = await BuildingPermit.countDocuments();
    const submitted = await BuildingPermit.countDocuments({ status: 'Submitted' });
    const underReview = await BuildingPermit.countDocuments({ status: 'Under Review' });
    const approved = await BuildingPermit.countDocuments({ status: 'Approved' });
    const paymentPending = await BuildingPermit.countDocuments({ status: 'Payment Pending' });
    const completed = await BuildingPermit.countDocuments({ status: 'Completed' });
    const rejected = await BuildingPermit.countDocuments({ status: 'Rejected' });

    // By building type
    const byType = await BuildingPermit.aggregate([
      {
        $group: {
          _id: '$buildingType',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // By ward
    const byWard = await BuildingPermit.aggregate([
      {
        $group: {
          _id: '$ward',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Average approval days
    const avgApprovalDays = await BuildingPermit.aggregate([
      {
        $match: { status: 'Completed', processingDays: { $exists: true } }
      },
      {
        $group: {
          _id: null,
          avgDays: { $avg: '$processingDays' }
        }
      }
    ]);

    // Total revenue
    const revenue = await BuildingPermit.aggregate([
      {
        $match: { 'payment.status': 'Success' }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$payment.amount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          total,
          submitted,
          underReview,
          approved,
          paymentPending,
          completed,
          rejected
        },
        byType,
        byWard,
        avgApprovalDays: avgApprovalDays[0]?.avgDays ? Math.round(avgApprovalDays[0].avgDays * 10) / 10 : 0,
        revenue: revenue[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch analytics'
    });
  }
});

/**
 * @route   POST /api/building-permits/:id/create-order
 * @desc    Create Razorpay order for payment
 * @access  Public
 */
router.post('/:id/create-order', async (req, res) => {
  try {
    const permit = await BuildingPermit.findById(req.params.id);
    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }

    if (permit.status !== 'Payment Pending' && permit.status !== 'Approved') {
      return res.status(400).json({
        success: false,
        message: 'Permit is not ready for payment'
      });
    }

    const order = await createPaymentOrder(
      permit.payment.amount,
      permit.referenceNumber,
      {
        applicantName: permit.applicantName,
        phone: permit.phone,
        buildingType: permit.buildingType
      }
    );

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        referenceNumber: permit.referenceNumber,
        key: process.env.RAZORPAY_KEY_ID || 'test_key'
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create payment order'
    });
  }
});

/**
 * @route   GET /api/building-permits/:id/certificate
 * @desc    Get permit certificate URL
 * @access  Public
 */
router.get('/:id/certificate', async (req, res) => {
  try {
    const permit = await BuildingPermit.findById(req.params.id)
      .populate('assignedOfficer', 'name');

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }

    if (permit.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Certificate not available. Payment must be completed first.'
      });
    }

    // Generate certificate if not exists
    if (!permit.certificateUrl) {
      try {
        const certificateUrl = await generatePermitCertificate(permit);
        permit.certificateUrl = certificateUrl;
        await permit.save();
      } catch (certError) {
        console.error('Certificate generation error:', certError);
      }
    }

    res.json({
      success: true,
      data: {
        certificateUrl: permit.certificateUrl,
        downloadUrl: `${process.env.API_URL || 'http://localhost:5000'}${permit.certificateUrl}`,
        referenceNumber: permit.referenceNumber,
        applicantName: permit.applicantName
      }
    });
  } catch (error) {
    console.error('Certificate error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get certificate'
    });
  }
});

export default router;
