import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import WeatherAlert from '../models/WeatherAlert.js';
import WeatherIssue from '../models/WeatherIssue.js';
import { 
  fetchLiveWeather, 
  fetchWeatherForecast,
  getWeatherHistory 
} from '../services/weatherService.js';
import { 
  broadcastWeatherAlert 
} from '../services/weatherNotificationService.js';
import { 
  generateWeatherInsights,
  generateWardRiskAssessment 
} from '../services/weatherAIService.js';

const router = express.Router();

/**
 * @route   GET /api/weather/live
 * @desc    Fetch live weather data
 * @access  Public
 */
router.get('/live', async (req, res) => {
  try {
    const { location = 'Palakkad' } = req.query;
    
    const weatherData = await fetchLiveWeather(location);
    
    res.json({
      success: true,
      data: weatherData
    });
  } catch (error) {
    console.error('Live weather error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch weather data'
    });
  }
});

/**
 * @route   GET /api/weather/forecast
 * @desc    Fetch weather forecast (5-day)
 * @access  Public
 */
router.get('/forecast', async (req, res) => {
  try {
    const { location = 'Palakkad' } = req.query;
    
    const forecast = await fetchWeatherForecast(location);
    
    res.json({
      success: true,
      data: forecast
    });
  } catch (error) {
    console.error('Forecast error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch forecast'
    });
  }
});

/**
 * @route   POST /api/weather/alerts
 * @desc    Create weather alert (Admin/Officer only)
 * @access  Private (Admin/Officer)
 */
router.post('/alerts', protect, authorize('admin', 'officer'), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      severity,
      location,
      ward,
      coordinates,
      validTill,
      image
    } = req.body;

    // Validation
    if (!title || !description || !category || !severity || !location || !validTill) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Create alert
    const alert = await WeatherAlert.create({
      title,
      description,
      category,
      severity,
      location,
      ward,
      coordinates,
      issuedBy: req.user._id,
      validTill: new Date(validTill),
      image,
      isActive: true
    });

    // Populate issuer info
    await alert.populate('issuedBy', 'name role');

    // Broadcast notifications
    const io = global.io;
    const notificationResults = await broadcastWeatherAlert(alert, io);

    // Update alert with notification status
    alert.notificationsSent = {
      sms: notificationResults.sms.success,
      email: notificationResults.email.success,
      push: notificationResults.push.success
    };
    alert.affectedUsers = notificationResults.affectedUsers;
    await alert.save();

    res.status(201).json({
      success: true,
      message: 'Weather alert created and broadcast successfully',
      data: alert,
      notifications: notificationResults
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create alert'
    });
  }
});

/**
 * @route   GET /api/weather/alerts
 * @desc    Get active weather alerts
 * @access  Public
 */
router.get('/alerts', async (req, res) => {
  try {
    const { ward, severity, limit = 20 } = req.query;

    const query = {
      isActive: true,
      validTill: { $gte: new Date() }
    };

    if (ward) query.ward = ward;
    if (severity) query.severity = severity;

    const alerts = await WeatherAlert.find(query)
      .populate('issuedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch alerts'
    });
  }
});

/**
 * @route   GET /api/weather/alerts/:id
 * @desc    Get single alert by ID
 * @access  Public
 */
router.get('/alerts/:id', async (req, res) => {
  try {
    const alert = await WeatherAlert.findById(req.params.id)
      .populate('issuedBy', 'name role');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    res.json({
      success: true,
      data: alert
    });
  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch alert'
    });
  }
});

/**
 * @route   PUT /api/weather/alerts/:id
 * @desc    Update weather alert
 * @access  Private (Admin/Officer)
 */
router.put('/alerts/:id', protect, authorize('admin', 'officer'), async (req, res) => {
  try {
    let alert = await WeatherAlert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Update fields
    const updateFields = [
      'title', 'description', 'category', 'severity',
      'location', 'ward', 'coordinates', 'validTill',
      'image', 'isActive'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        alert[field] = req.body[field];
      }
    });

    await alert.save();
    await alert.populate('issuedBy', 'name role');

    res.json({
      success: true,
      message: 'Alert updated successfully',
      data: alert
    });
  } catch (error) {
    console.error('Update alert error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update alert'
    });
  }
});

/**
 * @route   DELETE /api/weather/alerts/:id
 * @desc    Delete weather alert
 * @access  Private (Admin/Officer)
 */
router.delete('/alerts/:id', protect, authorize('admin', 'officer'), async (req, res) => {
  try {
    const alert = await WeatherAlert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    await alert.deleteOne();

    res.json({
      success: true,
      message: 'Alert deleted successfully'
    });
  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete alert'
    });
  }
});

/**
 * @route   GET /api/weather/history
 * @desc    Get weather history
 * @access  Public
 */
router.get('/history', async (req, res) => {
  try {
    const { location, ward, period = '7days' } = req.query;

    // Parse period
    const days = parseInt(period.replace('days', '')) || 7;

    const history = await getWeatherHistory(location, ward, days);

    res.json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch history'
    });
  }
});

/**
 * @route   GET /api/weather/insights
 * @desc    Get AI-powered weather insights
 * @access  Public
 */
router.get('/insights', async (req, res) => {
  try {
    const { location = 'Palakkad', ward } = req.query;

    const insights = await generateWeatherInsights(location, ward);

    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate insights'
    });
  }
});

/**
 * @route   GET /api/weather/risk-assessment
 * @desc    Get ward risk assessment
 * @access  Public
 */
router.get('/risk-assessment', async (req, res) => {
  try {
    const { ward } = req.query;

    if (!ward) {
      return res.status(400).json({
        success: false,
        message: 'Ward parameter is required'
      });
    }

    const assessment = await generateWardRiskAssessment(ward);

    res.json({
      success: true,
      data: assessment
    });
  } catch (error) {
    console.error('Risk assessment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate risk assessment'
    });
  }
});

/**
 * @route   GET /api/weather/stats
 * @desc    Get weather statistics for admin
 * @access  Private (Admin/Officer)
 */
router.get('/stats', protect, authorize('admin', 'officer'), async (req, res) => {
  try {
    const totalAlerts = await WeatherAlert.countDocuments();
    const activeAlerts = await WeatherAlert.countDocuments({
      isActive: true,
      validTill: { $gte: new Date() }
    });

    const alertsBySeverity = await WeatherAlert.aggregate([
      {
        $match: {
          isActive: true,
          validTill: { $gte: new Date() }
        }
      },
      {
        $group: {
          _id: '$severity',
          count: { $sum: 1 }
        }
      }
    ]);

    const alertsByCategory = await WeatherAlert.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const recentAlerts = await WeatherAlert.find()
      .populate('issuedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalAlerts,
        activeAlerts,
        alertsBySeverity,
        alertsByCategory,
        recentAlerts
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch statistics'
    });
  }
});

/**
 * @route   POST /api/weather/issues
 * @desc    Report weather-related issue (Citizen)
 * @access  Private
 */
router.post('/issues', protect, async (req, res) => {
  try {
    const {
      title,
      description,
      issueType,
      severity,
      location,
      ward,
      coordinates,
      images,
      affectedPeople
    } = req.body;

    if (!title || !description || !issueType || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const issue = await WeatherIssue.create({
      title,
      description,
      issueType,
      severity: severity || 'medium',
      location,
      ward,
      coordinates,
      images,
      affectedPeople,
      reportedBy: req.user._id,
      status: 'reported'
    });

    await issue.populate('reportedBy', 'name phone');

    // Notify officers via Socket.IO
    const io = global.io;
    if (io) {
      io.emit('weather_issue_reported', {
        issue: issue,
        message: `New weather issue reported: ${title}`
      });
    }

    res.status(201).json({
      success: true,
      message: 'Weather issue reported successfully',
      data: issue
    });
  } catch (error) {
    console.error('Report issue error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to report issue'
    });
  }
});

/**
 * @route   GET /api/weather/issues
 * @desc    Get weather issues
 * @access  Public
 */
router.get('/issues', async (req, res) => {
  try {
    const { ward, status, severity, limit = 50 } = req.query;

    const query = {};
    if (ward) query.ward = ward;
    if (status) query.status = status;
    if (severity) query.severity = severity;

    const issues = await WeatherIssue.find(query)
      .populate('reportedBy', 'name phone')
      .populate('assignedTo', 'name role')
      .sort({ priority: 1, createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: issues.length,
      data: issues
    });
  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch issues'
    });
  }
});

/**
 * @route   PUT /api/weather/issues/:id
 * @desc    Update weather issue status (Officer/Admin)
 * @access  Private (Officer/Admin)
 */
router.put('/issues/:id', protect, authorize('admin', 'officer'), async (req, res) => {
  try {
    const { status, assignedTo, remarks, resolvedAt } = req.body;

    const issue = await WeatherIssue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    if (status) issue.status = status;
    if (assignedTo) issue.assignedTo = assignedTo;
    if (remarks) issue.remarks = remarks;
    if (resolvedAt) issue.resolvedAt = resolvedAt;

    if (status === 'resolved' && !issue.resolvedAt) {
      issue.resolvedAt = new Date();
    }

    await issue.save();
    await issue.populate('reportedBy assignedTo', 'name role');

    res.json({
      success: true,
      message: 'Issue updated successfully',
      data: issue
    });
  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update issue'
    });
  }
});

/**
 * @route   GET /api/weather/heatmap
 * @desc    Get rainfall heatmap data for wards
 * @access  Public
 */
router.get('/heatmap', async (req, res) => {
  try {
    const { location = 'Palakkad' } = req.query;

    // Mock ward data with coordinates for Kerala wards
    // In production, this should come from a database
    const wardData = [
      { ward: '1', name: 'Ward 1', lat: 10.7867, lng: 76.6548, rainfall: Math.random() * 100 },
      { ward: '2', name: 'Ward 2', lat: 10.7900, lng: 76.6600, rainfall: Math.random() * 100 },
      { ward: '3', name: 'Ward 3', lat: 10.7850, lng: 76.6500, rainfall: Math.random() * 100 },
      { ward: '4', name: 'Ward 4', lat: 10.7920, lng: 76.6580, rainfall: Math.random() * 100 },
      { ward: '5', name: 'Ward 5', lat: 10.7880, lng: 76.6520, rainfall: Math.random() * 100 },
      { ward: '6', name: 'Ward 6', lat: 10.7910, lng: 76.6610, rainfall: Math.random() * 100 },
      { ward: '7', name: 'Ward 7', lat: 10.7840, lng: 76.6490, rainfall: Math.random() * 100 },
      { ward: '8', name: 'Ward 8', lat: 10.7930, lng: 76.6620, rainfall: Math.random() * 100 },
      { ward: '9', name: 'Ward 9', lat: 10.7860, lng: 76.6510, rainfall: Math.random() * 100 },
      { ward: '10', name: 'Ward 10', lat: 10.7890, lng: 76.6590, rainfall: Math.random() * 100 }
    ];

    res.json({
      success: true,
      data: wardData,
      location
    });
  } catch (error) {
    console.error('Heatmap error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch heatmap data'
    });
  }
});

export default router;
