import express from 'express';
import axios from 'axios';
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
import { getLocalBodiesByDistrict, findLocalBody } from '../data/keralaLocalBodies.js';
 
 const router = express.Router();

/**
 * @route   GET /api/weather/search
 * @desc    Search areas using OpenWeatherMap Geocoding API (no API key exposed to frontend)
 * @access  Public
 */
router.get('/search', async (req, res) => {
  try {
    const { query, limit = 5 } = req.query;
    if (!query) {
      return res.status(400).json({ success: false, message: 'query parameter is required' });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY || process.env.WEATHER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ success: false, message: 'OpenWeatherMap API key not configured' });
    }

    const geoRes = await axios.get('https://api.openweathermap.org/geo/1.0/direct', {
      params: {
        q: `${query},IN`,
        limit: Math.min(parseInt(limit) || 5, 10),
        appid: apiKey
      }
    });

    const results = (geoRes.data || []).map((p) => ({
      name: p.name,
      state: p.state,
      country: p.country,
      lat: p.lat,
      lon: p.lon,
      displayName: [p.name, p.state, p.country].filter(Boolean).join(', ')
    }));

    res.json({ success: true, count: results.length, data: results });
  } catch (error) {
    console.error('Weather search error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to search locations' });
  }
});

/**
 * @route   GET /api/weather/local-bodies
 * @desc    List Panchayat/Municipality/Corporation for a district (stub data)
 * @access  Public
 */
router.get('/local-bodies', async (req, res) => {
  try {
    const { district, search } = req.query;
    if (!district) {
      return res.status(400).json({ success: false, message: 'district parameter is required' });
    }
    let list = getLocalBodiesByDistrict(district);
    if (search && String(search).trim()) {
      const q = String(search).toLowerCase();
      list = list.filter(lb => lb.name.toLowerCase().includes(q) || lb.type.toLowerCase().includes(q));
    }
    // keep only safe fields
    const data = list.map(lb => ({ code: lb.code, name: lb.name, type: lb.type }));
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    console.error('Local bodies fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch local bodies' });
  }
});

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
    const { ward, severity, district, limit = 20 } = req.query;

    const query = {
      isActive: true,
      validTill: { $gte: new Date() }
    };

    if (ward) query.ward = ward;
    if (severity) query.severity = severity;
    if (district) query.location = district;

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
    const { location = 'Palakkad', q, localBody } = req.query;

    // Generate mock ward data per district around a center point
    // In production, replace with actual wards/coordinates from DB
    const centers = {
      Thiruvananthapuram: [8.5241, 76.9366],
      Kollam: [8.8932, 76.6141],
      Pathanamthitta: [9.2648, 76.7870],
      Alappuzha: [9.4981, 76.3388],
      Kottayam: [9.5916, 76.5222],
      Idukki: [9.8497, 76.9629],
      Ernakulam: [10.0850, 76.2711],
      Thrissur: [10.5276, 76.2144],
      Palakkad: [10.7867, 76.6548],
      Malappuram: [11.0730, 76.0740],
      Kozhikode: [11.2588, 75.7804],
      Wayanad: [11.6854, 76.1320],
      Kannur: [11.8745, 75.3704],
      Kasaragod: [12.5000, 74.9896]
    };

    let wardData = [];

    // If a specific local body is requested, generate wards around its center with its wardCount
    if (localBody) {
      const lb = findLocalBody(location, localBody) || findLocalBody(location, String(localBody).toUpperCase());
      if (!lb) {
        return res.status(404).json({ success: false, message: 'Local body not found for district' });
      }
      const baseLat = lb.center.lat;
      const baseLng = lb.center.lng;
      const count = Math.max(5, Math.min(lb.wardCount || 20, 100));
      wardData = Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const radius = 0.01 + (i % 6) * 0.0025; // tighter cluster
        const lat = baseLat + Math.sin(angle) * radius + (Math.random() - 0.5) * 0.0015;
        const lng = baseLng + Math.cos(angle) * radius + (Math.random() - 0.5) * 0.0015;
        const rainfall = Math.random() * 100;
        return {
          ward: String(i + 1),
          name: `Ward ${i + 1}`,
          lat,
          lng,
          rainfall
        };
      });
    } else {
      // Fallback: district-level synthetic wards (coarse view)
      const center = centers[location] || centers['Palakkad'];
      const [baseLat, baseLng] = center;
      const wardCount = 20;
      wardData = Array.from({ length: wardCount }).map((_, i) => {
        const angle = (i / wardCount) * Math.PI * 2;
        const radius = 0.02 + (i % 5) * 0.003; // ~2-3km spread
        const lat = baseLat + Math.sin(angle) * radius + (Math.random() - 0.5) * 0.002;
        const lng = baseLng + Math.cos(angle) * radius + (Math.random() - 0.5) * 0.002;
        const rainfall = Math.random() * 100; // mm
        return {
          ward: String(i + 1),
          name: `Ward ${i + 1}`,
          lat,
          lng,
          rainfall
        };
      });
    }

    // Optional simple search by ward number or name contains query
    if (q && String(q).trim()) {
      const query = String(q).trim().toLowerCase();
      wardData = wardData.filter(w =>
        w.ward.toLowerCase().includes(query) ||
        w.name.toLowerCase().includes(query)
      );
    }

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
