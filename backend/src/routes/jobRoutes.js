import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect, authorize } from '../middleware/auth.js';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import { calculateJobMatchScore, getJobRecommendations } from '../services/jobAIService.js';
import { sendApplicationSubmittedNotification, sendStatusUpdateNotification } from '../services/jobNotificationService.js';

const router = express.Router();

// Configure multer for resume/logo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'companyLogo' ? 'uploads/logos/' : 'uploads/resumes/';
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'companyLogo') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only images allowed for logo'));
      }
    } else {
      if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF or images allowed for resume'));
      }
    }
  }
});

/**
 * @route   GET /api/jobs
 * @desc    Get all jobs with filters
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const { 
      q, category, ward, jobType, 
      minSalary, maxSalary, education,
      page = 1, limit = 10, sort = '-createdAt'
    } = req.query;

    let query = { status: 'Active', isApproved: true };

    // Text search
    if (q) {
      query.$text = { $search: q };
    }

    // Filters
    if (category) query.category = category;
    if (ward) query.ward = ward;
    if (jobType) query.jobType = jobType;
    if (education) query.education = education;
    if (minSalary) query['salary.min'] = { $gte: parseInt(minSalary) };
    if (maxSalary) query['salary.max'] = { $lte: parseInt(maxSalary) };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const jobs = await Job.find(query)
      .populate('employer', 'name')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: jobs
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch jobs'
    });
  }
});

/**
 * @route   POST /api/jobs
 * @desc    Create new job
 * @access  Private (Employer/Officer/Admin)
 */
router.post('/', protect, authorize('employer', 'officer', 'admin'), upload.single('companyLogo'), async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      employer: req.user._id,
      companyLogo: req.file ? `/uploads/logos/${req.file.filename}` : null
    };

    // Parse arrays if sent as strings
    if (typeof jobData.skills === 'string') {
      jobData.skills = jobData.skills.split(',').map(s => s.trim());
    }
    if (typeof jobData.benefits === 'string') {
      jobData.benefits = jobData.benefits.split(',').map(b => b.trim());
    }

    const job = await Job.create(jobData);

    // Emit Socket.IO event
    const io = global.io;
    if (io) {
      io.emit('new_job', {
        title: 'New Job Posted',
        message: `${job.title} at ${job.company}`,
        job
      });
    }

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      data: job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create job'
    });
  }
});

/**
 * @route   GET /api/jobs/:id
 * @desc    Get single job
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name email phone');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Increment views
    job.views += 1;
    await job.save();

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch job'
    });
  }
});

/**
 * @route   PATCH /api/jobs/:id
 * @desc    Update job
 * @access  Private (Employer/Admin)
 */
router.patch('/:id', protect, authorize('employer', 'officer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership
    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    Object.assign(job, req.body);
    await job.save();

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: job
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update job'
    });
  }
});

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete job
 * @access  Private (Employer/Admin)
 */
router.delete('/:id', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    await job.deleteOne();

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete job'
    });
  }
});

/**
 * @route   POST /api/jobs/:id/apply
 * @desc    Apply for job
 * @access  Private (Citizen)
 */
router.post('/:id/apply', protect, upload.single('resume'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications'
      });
    }

    // Check if already applied
    const existingApplication = await JobApplication.findOne({
      job: req.params.id,
      applicant: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    const applicationData = {
      ...req.body,
      job: req.params.id,
      applicant: req.user._id,
      resume: req.file ? `/uploads/resumes/${req.file.filename}` : null
    };

    // Parse skills if string
    if (typeof applicationData.skills === 'string') {
      applicationData.skills = applicationData.skills.split(',').map(s => s.trim());
    }

    // Calculate AI match score
    const matchResult = await calculateJobMatchScore(job, applicationData);
    applicationData.aiMatchScore = matchResult.score;

    const application = await JobApplication.create(applicationData);
    application.statusHistory.push({
      status: 'Submitted',
      remarks: 'Application submitted',
      updatedAt: new Date()
    });
    await application.save();

    // Update job application count
    job.applicationCount += 1;
    await job.save();

    // Send notifications
    const notificationResults = await sendApplicationSubmittedNotification(application, job);
    application.notificationsSent = {
      email: notificationResults.email.success,
      sms: notificationResults.sms.success
    };
    await application.save();

    res.status(201).json({
      success: true,
      message: `Application submitted successfully. Application ID: ${application.applicationId}`,
      data: {
        application,
        matchScore: matchResult.score,
        matchDetails: {
          strengths: matchResult.strengths,
          gaps: matchResult.gaps
        }
      }
    });
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit application'
    });
  }
});

/**
 * @route   GET /api/jobs/:id/applications
 * @desc    Get applications for a job
 * @access  Private (Employer/Admin)
 */
router.get('/:id/applications', protect, authorize('employer', 'officer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const { status, page = 1, limit = 10 } = req.query;
    let query = { job: req.params.id };
    
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const applications = await JobApplication.find(query)
      .populate('applicant', 'name email phone')
      .sort({ aiMatchScore: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await JobApplication.countDocuments(query);

    res.json({
      success: true,
      count: applications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: applications
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch applications'
    });
  }
});

/**
 * @route   PATCH /api/jobs/applications/:id/status
 * @desc    Update application status
 * @access  Private (Employer/Admin)
 */
router.patch('/applications/:id/status', protect, authorize('employer', 'officer', 'admin'), async (req, res) => {
  try {
    const { status, employerNotes, interviewDate } = req.body;

    const application = await JobApplication.findById(req.params.id)
      .populate('job');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const oldStatus = application.status;

    if (status) application.status = status;
    if (employerNotes) application.employerNotes = employerNotes;
    if (interviewDate) application.interviewDate = interviewDate;

    application.statusHistory.push({
      status: status || application.status,
      remarks: employerNotes || `Status updated to ${status}`,
      updatedBy: req.user._id,
      updatedAt: new Date()
    });

    await application.save();

    // Send notifications
    if (status && status !== oldStatus) {
      await sendStatusUpdateNotification(application, application.job, oldStatus);
    }

    res.json({
      success: true,
      message: 'Application status updated',
      data: application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update status'
    });
  }
});

/**
 * @route   GET /api/jobs/my/applications
 * @desc    Get user's applications
 * @access  Private (Citizen)
 */
router.get('/my/applications', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let query = { applicant: req.user._id };
    
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const applications = await JobApplication.find(query)
      .populate('job')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await JobApplication.countDocuments(query);

    res.json({
      success: true,
      count: applications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: applications
    });
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch applications'
    });
  }
});

/**
 * @route   GET /api/jobs/recommendations
 * @desc    Get AI job recommendations
 * @access  Private
 */
router.get('/recommendations/me', protect, async (req, res) => {
  try {
    const userProfile = {
      skills: req.user.skills || [],
      experience: req.user.experience || 0,
      education: req.user.education || 'Any',
      currentLocation: req.user.location || ''
    };

    const activeJobs = await Job.find({ status: 'Active', isApproved: true }).limit(50);
    const recommendations = await getJobRecommendations(userProfile, activeJobs);

    res.json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get recommendations'
    });
  }
});

/**
 * @route   GET /api/jobs/analytics/summary
 * @desc    Get job analytics
 * @access  Private (Admin)
 */
router.get('/analytics/summary', protect, authorize('admin', 'officer'), async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'Active' });
    const totalApplications = await JobApplication.countDocuments();

    const jobsByCategory = await Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const jobsByWard = await Job.aggregate([
      { $group: { _id: '$ward', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const applicationsByStatus = await JobApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalJobs,
          activeJobs,
          totalApplications
        },
        jobsByCategory,
        jobsByWard,
        applicationsByStatus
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

export default router;
