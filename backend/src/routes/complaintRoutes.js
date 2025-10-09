import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect, authorize } from '../middleware/auth.js';
import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import { categorizeComplaint, suggestOfficerAssignment, generateComplaintGuidance } from '../services/complaintAIService.js';
import { sendComplaintFiledNotification, sendStatusUpdateNotification, sendOfficerAssignmentNotification } from '../services/complaintNotificationService.js';

const router = express.Router();

// Configure multer for photo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/complaints/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'complaint-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB limit
  }
});

/**
 * @route   POST /api/complaints
 * @desc    File a new complaint
 * @access  Public (with phone) or Private (authenticated)
 */
router.post('/', protect, upload.single('photo'), async (req, res) => {
  try {
    const {
      ward,
      category,
      title,
      description,
      location,
      priority,
      email
    } = req.body;

    // Get name, phone, and email from authenticated user or request
    const name = req.user?.name || req.body.name;
    const phone = req.user?.phone || req.body.phone;
    const userEmail = email || req.user?.email || null;

    // Validation
    if (!ward || !category || !title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate email format if provided
    if (userEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address'
        });
      }
    }

    // Get AI categorization if description provided
    let aiSuggestion = null;
    if (description) {
      try {
        aiSuggestion = await categorizeComplaint(description);
      } catch (error) {
        console.error('AI categorization failed:', error);
      }
    }

    // Determine priority based on AI urgency or use provided priority
    let finalPriority = priority || 'medium';
    if (aiSuggestion && aiSuggestion.urgency) {
      finalPriority = aiSuggestion.urgency;
    }

    // Handle uploaded photo
    const photos = req.file ? [`/uploads/complaints/${req.file.filename}`] : [];

    // Parse location if provided
    let locationData = null;
    if (location) {
      try {
        const parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;
        // Transform to match model structure
        locationData = {
          address: parsedLocation.address || '',
          coordinates: {
            lat: parsedLocation.lat,
            lng: parsedLocation.lng
          }
        };
      } catch (error) {
        console.error('Location parse error:', error);
      }
    }

    // Create complaint
    const complaint = await Complaint.create({
      name,
      phone,
      email: userEmail,
      ward,
      category,
      title,
      description,
      photos,
      location: locationData,
      status: 'Pending',
      priority: finalPriority,
      citizen: req.user ? req.user._id : null,
      aiSuggestion,
      timeline: [{
        status: 'Pending',
        message: 'Complaint filed',
        updatedAt: new Date()
      }]
    });

    // Send notifications (don't fail if notifications fail)
    try {
      const notificationResults = await sendComplaintFiledNotification(complaint);
      
      // Update notification status
      complaint.notificationsSent = {
        email: notificationResults.email.success,
        sms: notificationResults.sms.success,
        push: notificationResults.push.success
      };
      await complaint.save();
    } catch (notificationError) {
      console.error('Notification error (non-critical):', notificationError.message);
      // Continue anyway - complaint is already saved
    }

    // Emit Socket.IO event for real-time updates
    const io = global.io;
    if (io) {
      io.emit('new_complaint', {
        success: true,
        complaint,
        message: `✅ New complaint ${complaint.complaintId} filed successfully in Ward ${ward}`,
        notification: {
          type: 'success',
          title: 'Complaint Filed',
          body: `${complaint.name} filed a ${complaint.category} complaint in Ward ${ward}`,
          timestamp: new Date()
        }
      });
    }

    res.status(201).json({
      success: true,
      message: `✅ Complaint filed successfully! Your ticket ID: ${complaint.complaintId}`,
      data: complaint,
      aiSuggestion: aiSuggestion ? {
        suggestedCategory: aiSuggestion.category,
        confidence: aiSuggestion.confidence,
        urgency: aiSuggestion.urgency
      } : null
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to file complaint'
    });
  }
});

/**
 * @route   PATCH /api/complaints/:id/status
 * @desc    Update complaint status (Officer/Admin)
 * @access  Private (Officer/Admin)
 */
router.patch('/:id/status', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { status, notes, assignedTo } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const oldStatus = complaint.status;

    // Update status
    if (status) {
      complaint.status = status;
    }

    // Update assigned officer
    if (assignedTo) {
      complaint.assignedTo = assignedTo;
    }

    // Add note if provided
    if (notes) {
      complaint.notes.push({
        message: notes,
        addedBy: req.user._id,
        addedAt: new Date()
      });
    }

    // Add to timeline
    complaint.timeline.push({
      status: status || complaint.status,
      message: notes || `Status updated to ${status}`,
      updatedBy: req.user._id,
      updatedAt: new Date()
    });

    await complaint.save();
    await complaint.populate('assignedTo citizen', 'name phone role');

    // Send notifications if status changed
    if (status && status !== oldStatus) {
      await sendStatusUpdateNotification(complaint, oldStatus);
    }

    // Notify assigned officer
    if (assignedTo) {
      const officer = await User.findById(assignedTo);
      if (officer) {
        await sendOfficerAssignmentNotification(complaint, officer);
      }
    }

    // Emit Socket.IO event
    const io = global.io;
    if (io) {
      io.emit('complaint_updated', {
        complaint,
        oldStatus,
        newStatus: status
      });
    }

    res.json({
      success: true,
      message: 'Complaint status updated successfully',
      data: complaint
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
 * @route   GET /api/complaints
 * @desc    Get all complaints (with filters)
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const { ward, category, status, phone, page = 1, limit = 10 } = req.query;

    let query = {};

    // Role-based filtering
    if (req.user.role === 'citizen') {
      // Citizens see only their complaints
      query.citizen = req.user._id;
    } else if (req.user.role === 'officer') {
      // Officers see complaints in their assigned wards or assigned to them
      query.$or = [
        { assignedTo: req.user._id },
        { status: 'Pending' } // All pending complaints
      ];
    }
    // Admins see all (no additional filter)

    // Apply filters
    if (ward) query.ward = ward;
    if (category) query.category = category;
    if (status) query.status = status;
    if (phone) query.phone = phone;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const complaints = await Complaint.find(query)
      .populate('citizen', 'name phone')
      .populate('assignedTo', 'name role')
      .populate('notes.addedBy', 'name')
      .populate('timeline.updatedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(query);

    res.json({
      success: true,
      count: complaints.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: complaints
    });
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch complaints'
    });
  }
});

/**
 * @route   GET /api/complaints/:id
 * @desc    Get single complaint details
 * @access  Public (with complaint ID) or Private
 */
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizen', 'name phone')
      .populate('assignedTo', 'name role phone')
      .populate('notes.addedBy', 'name role')
      .populate('timeline.updatedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.json({
      success: true,
      data: complaint
    });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch complaint'
    });
  }
});

/**
 * @route   DELETE /api/complaints/:id
 * @desc    Delete complaint (Admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    await complaint.deleteOne();

    res.json({
      success: true,
      message: 'Complaint deleted successfully'
    });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete complaint'
    });
  }
});

/**
 * @route   POST /api/complaints/ai/categorize
 * @desc    AI-based complaint categorization
 * @access  Public
 */
router.post('/ai/categorize', async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Description is required'
      });
    }

    const result = await categorizeComplaint(description);
    const guidance = await generateComplaintGuidance(result.category, description);
    const suggestedOfficer = suggestOfficerAssignment(result.category);

    res.json({
      success: true,
      data: {
        category: result.category,
        confidence: result.confidence,
        urgency: result.urgency,
        reasoning: result.reasoning,
        guidance,
        suggestedOfficer,
        aiProvider: result.aiProvider
      }
    });
  } catch (error) {
    console.error('AI categorization error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to categorize complaint'
    });
  }
});

/**
 * @route   GET /api/complaints/track/:complaintId
 * @desc    Track complaint by ID or phone
 * @access  Public
 */
router.get('/track/:complaintId', async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { phone } = req.query;

    let query = { complaintId };
    if (phone) {
      query.phone = phone;
    }

    const complaint = await Complaint.findOne(query)
      .populate('assignedTo', 'name role')
      .populate('timeline.updatedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found. Please check your Complaint ID and phone number.'
      });
    }

    res.json({
      success: true,
      data: {
        complaintId: complaint.complaintId,
        status: complaint.status,
        category: complaint.category,
        ward: complaint.ward,
        createdAt: complaint.createdAt,
        resolvedAt: complaint.resolvedAt,
        resolutionTime: complaint.resolutionTime,
        assignedTo: complaint.assignedTo,
        timeline: complaint.timeline
      }
    });
  } catch (error) {
    console.error('Track complaint error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to track complaint'
    });
  }
});

/**
 * @route   GET /api/complaints/analytics/summary
 * @desc    Get complaint analytics
 * @access  Private (Officer/Admin)
 */
router.get('/analytics/summary', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const pending = await Complaint.countDocuments({ status: 'Pending' });
    const inProgress = await Complaint.countDocuments({ status: 'In Progress' });
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const rejected = await Complaint.countDocuments({ status: 'Rejected' });

    // Complaints by category
    const byCategory = await Complaint.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Complaints by ward
    const byWard = await Complaint.aggregate([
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

    // Average resolution time
    const avgResolutionTime = await Complaint.aggregate([
      {
        $match: { status: 'Resolved', resolutionTime: { $exists: true } }
      },
      {
        $group: {
          _id: null,
          avgTime: { $avg: '$resolutionTime' }
        }
      }
    ]);

    // Recent complaints
    const recentComplaints = await Complaint.find()
      .populate('citizen', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    // Officer performance (if admin)
    let officerPerformance = [];
    if (req.user.role === 'admin') {
      officerPerformance = await Complaint.aggregate([
        {
          $match: { assignedTo: { $exists: true }, status: 'Resolved' }
        },
        {
          $group: {
            _id: '$assignedTo',
            resolved: { $sum: 1 },
            avgResolutionTime: { $avg: '$resolutionTime' }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'officer'
          }
        },
        {
          $unwind: '$officer'
        },
        {
          $project: {
            name: '$officer.name',
            resolved: 1,
            avgResolutionTime: { $round: ['$avgResolutionTime', 1] }
          }
        },
        {
          $sort: { resolved: -1 }
        }
      ]);
    }

    res.json({
      success: true,
      data: {
        summary: {
          total,
          pending,
          inProgress,
          resolved,
          rejected
        },
        byCategory,
        byWard,
        avgResolutionTime: avgResolutionTime[0]?.avgTime ? Math.round(avgResolutionTime[0].avgTime * 10) / 10 : 0,
        recentComplaints,
        officerPerformance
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
 * @route   POST /api/complaints/:id/feedback
 * @desc    Submit feedback for resolved complaint
 * @access  Public
 */
router.post('/:id/feedback', async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Can only provide feedback for resolved complaints'
      });
    }

    complaint.feedback = {
      rating,
      comment,
      submittedAt: new Date()
    };

    await complaint.save();

    res.json({
      success: true,
      message: 'Thank you for your feedback!',
      data: complaint
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit feedback'
    });
  }
});

export default router;
