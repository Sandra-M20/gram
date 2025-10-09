import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect, authorize } from '../middleware/auth.js';
import WasteRequest from '../models/WasteRequest.js';
import WasteBin from '../models/WasteBin.js';
import WasteVehicle from '../models/WasteVehicle.js';

const router = express.Router();

// Configure multer for waste photos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/waste/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'waste-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images allowed'));
    }
  }
});

/**
 * @route   POST /api/waste/requests
 * @desc    Schedule waste pickup
 * @access  Private
 */
router.post('/requests', protect, upload.array('photos', 3), async (req, res) => {
  try {
    const requestData = {
      ...req.body,
      citizen: req.user._id,
      photos: req.files ? req.files.map(file => `/uploads/waste/${file.filename}`) : []
    };

    // Parse location if string
    if (typeof requestData.location === 'string') {
      requestData.location = JSON.parse(requestData.location);
    }

    const request = await WasteRequest.create(requestData);

    // Emit Socket.IO event
    const io = global.io;
    if (io) {
      io.emit('new_waste_request', {
        title: 'New Waste Pickup Request',
        message: `New ${request.wasteType} pickup in Ward ${request.ward}`,
        request
      });
    }

    res.status(201).json({
      success: true,
      message: `Pickup scheduled successfully. Request ID: ${request.requestId}`,
      data: request
    });
  } catch (error) {
    console.error('Create waste request error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to schedule pickup'
    });
  }
});

/**
 * @route   GET /api/waste/requests
 * @desc    Get waste requests
 * @access  Private
 */
router.get('/requests', protect, async (req, res) => {
  try {
    const { ward, status, wasteType, page = 1, limit = 10 } = req.query;
    let query = {};

    // Role-based filtering
    if (req.user.role === 'citizen') {
      query.citizen = req.user._id;
    } else if (req.user.role === 'officer') {
      query.$or = [
        { assignedOfficer: req.user._id },
        { status: 'Pending' }
      ];
    }

    // Apply filters
    if (ward) query.ward = ward;
    if (status) query.status = status;
    if (wasteType) query.wasteType = wasteType;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await WasteRequest.find(query)
      .populate('citizen', 'name phone')
      .populate('assignedOfficer', 'name')
      .populate('assignedVehicle')
      .sort({ scheduledDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await WasteRequest.countDocuments(query);

    res.json({
      success: true,
      count: requests.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: requests
    });
  } catch (error) {
    console.error('Get waste requests error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch requests'
    });
  }
});

/**
 * @route   PATCH /api/waste/requests/:id/status
 * @desc    Update waste request status
 * @access  Private (Officer/Admin)
 */
router.patch('/requests/:id/status', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { status, notes, assignedOfficer, assignedVehicle } = req.body;

    const request = await WasteRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    if (status) request.status = status;
    if (notes) request.notes = notes;
    if (assignedOfficer) request.assignedOfficer = assignedOfficer;
    if (assignedVehicle) request.assignedVehicle = assignedVehicle;

    if (status === 'Collected') {
      request.collectedAt = new Date();
    }

    await request.save();

    // Emit Socket.IO event
    const io = global.io;
    if (io && request.citizen) {
      io.to(request.citizen.toString()).emit('waste_status_updated', {
        title: 'Pickup Status Updated',
        message: `Your waste pickup status: ${status}`,
        request
      });
    }

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: request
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
 * @route   POST /api/waste/bins
 * @desc    Add waste bin
 * @access  Private (Admin)
 */
router.post('/bins', protect, authorize('admin'), async (req, res) => {
  try {
    const bin = await WasteBin.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Bin added successfully',
      data: bin
    });
  } catch (error) {
    console.error('Create bin error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to add bin'
    });
  }
});

/**
 * @route   GET /api/waste/bins
 * @desc    Get all bins
 * @access  Public
 */
router.get('/bins', async (req, res) => {
  try {
    const { ward, status } = req.query;
    let query = {};

    if (ward) query.ward = ward;
    if (status) query.status = status;

    const bins = await WasteBin.find(query).sort({ ward: 1 });

    res.json({
      success: true,
      count: bins.length,
      data: bins
    });
  } catch (error) {
    console.error('Get bins error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch bins'
    });
  }
});

/**
 * @route   POST /api/waste/bins/:id/report
 * @desc    Report bin overflow
 * @access  Private
 */
router.post('/bins/:id/report', protect, upload.single('photo'), async (req, res) => {
  try {
    const bin = await WasteBin.findById(req.params.id);
    if (!bin) {
      return res.status(404).json({
        success: false,
        message: 'Bin not found'
      });
    }

    bin.overflowReports.push({
      reportedBy: req.user._id,
      photo: req.file ? `/uploads/waste/${req.file.filename}` : null,
      description: req.body.description,
      reportedAt: new Date()
    });

    bin.currentLevel = Math.min(100, bin.currentLevel + 20);
    await bin.save();

    // Emit Socket.IO event
    const io = global.io;
    if (io) {
      io.emit('bin_overflow_reported', {
        title: 'Bin Overflow Reported',
        message: `Bin ${bin.binId} in Ward ${bin.ward} reported as overflowing`,
        bin
      });
    }

    res.json({
      success: true,
      message: 'Overflow reported successfully',
      data: bin
    });
  } catch (error) {
    console.error('Report overflow error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to report overflow'
    });
  }
});

/**
 * @route   GET /api/waste/vehicles
 * @desc    Get all vehicles
 * @access  Private (Officer/Admin)
 */
router.get('/vehicles', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const { ward, status } = req.query;
    let query = {};

    if (ward) query.ward = ward;
    if (status) query.status = status;

    const vehicles = await WasteVehicle.find(query)
      .populate('driver', 'name phone')
      .populate('currentRoute');

    res.json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    console.error('Get vehicles error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch vehicles'
    });
  }
});

/**
 * @route   PATCH /api/waste/vehicles/:id/location
 * @desc    Update vehicle location (live tracking)
 * @access  Private (Officer/Driver)
 */
router.patch('/vehicles/:id/location', protect, async (req, res) => {
  try {
    const { lat, lng } = req.body;

    const vehicle = await WasteVehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    vehicle.currentLocation = {
      coordinates: { lat, lng },
      updatedAt: new Date()
    };
    await vehicle.save();

    // Emit Socket.IO event for live tracking
    const io = global.io;
    if (io) {
      io.emit('vehicle_location_updated', {
        vehicleId: vehicle._id,
        vehicleNumber: vehicle.vehicleNumber,
        location: vehicle.currentLocation
      });
    }

    res.json({
      success: true,
      message: 'Location updated',
      data: vehicle
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update location'
    });
  }
});

/**
 * @route   GET /api/waste/analytics
 * @desc    Get waste management analytics
 * @access  Private (Officer/Admin)
 */
router.get('/analytics', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const totalRequests = await WasteRequest.countDocuments();
    const pendingRequests = await WasteRequest.countDocuments({ status: 'Pending' });
    const collectedToday = await WasteRequest.countDocuments({
      status: 'Collected',
      collectedAt: { $gte: new Date().setHours(0, 0, 0, 0) }
    });

    const requestsByType = await WasteRequest.aggregate([
      { $group: { _id: '$wasteType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const requestsByWard = await WasteRequest.aggregate([
      { $group: { _id: '$ward', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const requestsByStatus = await WasteRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const overflowingBins = await WasteBin.countDocuments({ status: 'Overflowing' });
    const activeVehicles = await WasteVehicle.countDocuments({ status: { $in: ['On Route', 'Collecting'] } });

    res.json({
      success: true,
      data: {
        summary: {
          totalRequests,
          pendingRequests,
          collectedToday,
          overflowingBins,
          activeVehicles
        },
        requestsByType,
        requestsByWard,
        requestsByStatus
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
 * @route   GET /api/waste/calendar
 * @desc    Get waste collection calendar
 * @access  Public
 */
router.get('/calendar', async (req, res) => {
  try {
    const { ward, month, year } = req.query;
    
    const startDate = new Date(year || new Date().getFullYear(), month ? month - 1 : new Date().getMonth(), 1);
    const endDate = new Date(year || new Date().getFullYear(), month ? month : new Date().getMonth() + 1, 0);

    let query = {
      scheduledDate: { $gte: startDate, $lte: endDate }
    };

    if (ward) query.ward = ward;

    const schedule = await WasteRequest.find(query)
      .select('scheduledDate wasteType ward status')
      .sort({ scheduledDate: 1 });

    res.json({
      success: true,
      count: schedule.length,
      data: schedule
    });
  } catch (error) {
    console.error('Calendar error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch calendar'
    });
  }
});

export default router;
