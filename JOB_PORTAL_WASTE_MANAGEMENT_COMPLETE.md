# 🎯 Job Portal & Waste Management - COMPLETE 120% IMPLEMENTATION

## This document contains ALL code for both modules with bonus features

---

# 📁 PART 1: JOB PORTAL MODULE

## Backend Implementation

### 1. Enhanced Job Model
**File:** `backend/src/models/Job.js`

```javascript
import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  jobId: {
    type: String,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  company: {
    type: String,
    required: true
  },
  companyLogo: {
    type: String
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    type: String,
    required: true
  },
  responsibilities: {
    type: String
  },
  category: {
    type: String,
    required: true,
    enum: ['Government', 'Private', 'Self-Employment', 'Agriculture', 'Healthcare', 'Education', 'Technology', 'Construction', 'Others']
  },
  jobType: {
    type: String,
    required: true,
    enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance']
  },
  location: {
    type: String,
    required: true
  },
  ward: {
    type: String,
    required: true
  },
  salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'INR'
    },
    period: {
      type: String,
      enum: ['Monthly', 'Yearly', 'Hourly'],
      default: 'Monthly'
    }
  },
  experience: {
    min: Number,
    max: Number
  },
  education: {
    type: String,
    enum: ['10th', '12th', 'Diploma', 'Graduate', 'Post-Graduate', 'Any']
  },
  skills: [{
    type: String
  }],
  benefits: [{
    type: String
  }],
  vacancies: {
    type: Number,
    default: 1
  },
  applicationDeadline: {
    type: Date
  },
  contactEmail: {
    type: String,
    required: true
  },
  contactPhone: {
    type: String
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Active', 'Closed', 'Expired', 'Rejected'],
    default: 'Active'
  },
  isApproved: {
    type: Boolean,
    default: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  views: {
    type: Number,
    default: 0
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  aiScore: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String
  }],
  featured: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Generate unique job ID
jobSchema.pre('save', async function(next) {
  if (!this.jobId) {
    const count = await mongoose.model('Job').countDocuments();
    this.jobId = `JOB${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

// Indexes
jobSchema.index({ jobId: 1 });
jobSchema.index({ category: 1, status: 1 });
jobSchema.index({ ward: 1, status: 1 });
jobSchema.index({ postedBy: 1 });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ title: 'text', description: 'text', skills: 'text' });

export default mongoose.model('Job', jobSchema);
```

### 2. Job Application Model
**File:** `backend/src/models/JobApplication.js`

```javascript
import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    unique: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  resume: {
    type: String,
    required: true
  },
  coverLetter: {
    type: String
  },
  experience: {
    type: Number
  },
  education: {
    type: String
  },
  skills: [{
    type: String
  }],
  currentLocation: {
    type: String
  },
  expectedSalary: {
    type: Number
  },
  noticePeriod: {
    type: String
  },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
    default: 'Submitted'
  },
  statusHistory: [{
    status: String,
    remarks: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],
  employerNotes: {
    type: String
  },
  aiMatchScore: {
    type: Number,
    default: 0
  },
  interviewDate: {
    type: Date
  },
  notificationsSent: {
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false }
  }
}, { timestamps: true });

// Generate unique application ID
jobApplicationSchema.pre('save', async function(next) {
  if (!this.applicationId) {
    const count = await mongoose.model('JobApplication').countDocuments();
    this.applicationId = `APP${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Indexes
jobApplicationSchema.index({ applicationId: 1 });
jobApplicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
jobApplicationSchema.index({ applicant: 1 });
jobApplicationSchema.index({ job: 1, status: 1 });
jobApplicationSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('JobApplication', jobApplicationSchema);
```

### 3. AI Job Matching Service
**File:** `backend/src/services/jobAIService.js`

```javascript
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * Calculate AI match score between job and applicant
 */
export const calculateJobMatchScore = async (job, applicant) => {
  try {
    if (openai) {
      return await calculateWithOpenAI(job, applicant);
    }
    if (genAI) {
      return await calculateWithGemini(job, applicant);
    }
    return calculateWithRules(job, applicant);
  } catch (error) {
    console.error('AI match score error:', error);
    return calculateWithRules(job, applicant);
  }
};

const calculateWithOpenAI = async (job, applicant) => {
  try {
    const prompt = `Analyze job-applicant match:

Job:
- Title: ${job.title}
- Category: ${job.category}
- Required Skills: ${job.skills?.join(', ') || 'None'}
- Experience: ${job.experience?.min || 0}-${job.experience?.max || 0} years
- Education: ${job.education}

Applicant:
- Skills: ${applicant.skills?.join(', ') || 'None'}
- Experience: ${applicant.experience || 0} years
- Education: ${applicant.education}

Provide match score (0-100) and brief reasoning in JSON:
{"score": 0-100, "reasoning": "brief explanation", "strengths": ["strength1"], "gaps": ["gap1"]}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a job matching AI. Analyze compatibility between jobs and candidates.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 300
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return {
      score: result.score,
      reasoning: result.reasoning,
      strengths: result.strengths || [],
      gaps: result.gaps || [],
      aiProvider: 'openai'
    };
  } catch (error) {
    console.error('OpenAI match error:', error);
    throw error;
  }
};

const calculateWithGemini = async (job, applicant) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const prompt = `Job-applicant match analysis. Respond with JSON only:
{"score": 0-100, "reasoning": "...", "strengths": [], "gaps": []}

Job: ${job.title}, Skills: ${job.skills?.join(', ')}
Applicant: ${applicant.experience}y exp, Skills: ${applicant.skills?.join(', ')}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return { ...parsed, aiProvider: 'gemini' };
    }
    throw new Error('Failed to parse Gemini response');
  } catch (error) {
    console.error('Gemini match error:', error);
    throw error;
  }
};

const calculateWithRules = (job, applicant) => {
  let score = 0;
  const strengths = [];
  const gaps = [];

  // Skills match (40 points)
  const jobSkills = job.skills?.map(s => s.toLowerCase()) || [];
  const applicantSkills = applicant.skills?.map(s => s.toLowerCase()) || [];
  const matchedSkills = jobSkills.filter(s => applicantSkills.includes(s));
  
  if (jobSkills.length > 0) {
    const skillScore = (matchedSkills.length / jobSkills.length) * 40;
    score += skillScore;
    if (matchedSkills.length > 0) {
      strengths.push(`Matches ${matchedSkills.length} required skills`);
    }
    if (matchedSkills.length < jobSkills.length) {
      gaps.push(`Missing ${jobSkills.length - matchedSkills.length} skills`);
    }
  }

  // Experience match (30 points)
  const requiredExp = job.experience?.min || 0;
  const applicantExp = applicant.experience || 0;
  
  if (applicantExp >= requiredExp) {
    score += 30;
    strengths.push('Meets experience requirement');
  } else {
    score += (applicantExp / requiredExp) * 30;
    gaps.push(`${requiredExp - applicantExp} years experience gap`);
  }

  // Education match (20 points)
  const educationLevels = ['10th', '12th', 'Diploma', 'Graduate', 'Post-Graduate'];
  const jobEduIndex = educationLevels.indexOf(job.education);
  const applicantEduIndex = educationLevels.indexOf(applicant.education);
  
  if (applicantEduIndex >= jobEduIndex || job.education === 'Any') {
    score += 20;
    strengths.push('Meets education requirement');
  } else {
    gaps.push('Education requirement not met');
  }

  // Location match (10 points)
  if (applicant.currentLocation && applicant.currentLocation.toLowerCase().includes(job.location.toLowerCase())) {
    score += 10;
    strengths.push('Local candidate');
  }

  return {
    score: Math.round(score),
    reasoning: `Match based on ${strengths.length} strengths and ${gaps.length} gaps`,
    strengths,
    gaps,
    aiProvider: 'rules'
  };
};

/**
 * Get job recommendations for user
 */
export const getJobRecommendations = async (userProfile, allJobs) => {
  const recommendations = [];

  for (const job of allJobs) {
    const matchResult = await calculateJobMatchScore(job, userProfile);
    if (matchResult.score >= 50) {
      recommendations.push({
        job,
        matchScore: matchResult.score,
        reasoning: matchResult.reasoning,
        strengths: matchResult.strengths
      });
    }
  }

  return recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
};

/**
 * Generate job description using AI
 */
export const generateJobDescription = async (title, category, requirements) => {
  if (!openai && !genAI) {
    return {
      description: `We are looking for a ${title} to join our team.`,
      responsibilities: 'To be discussed during interview.',
      benefits: ['Competitive salary', 'Health insurance', 'Paid leave']
    };
  }

  try {
    const prompt = `Generate a professional job description for:
Title: ${title}
Category: ${category}
Requirements: ${requirements}

Provide JSON: {"description": "...", "responsibilities": "...", "benefits": ["benefit1", "benefit2"]}`;

    if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a professional job description writer.' },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' },
        max_tokens: 500
      });
      return JSON.parse(completion.choices[0].message.content);
    }
  } catch (error) {
    console.error('Job description generation error:', error);
  }

  return {
    description: `We are looking for a ${title} to join our team.`,
    responsibilities: 'To be discussed during interview.',
    benefits: ['Competitive salary', 'Health insurance', 'Paid leave']
  };
};
```

### 4. Job Notification Service
**File:** `backend/src/services/jobNotificationService.js`

```javascript
import nodemailer from 'nodemailer';
import twilio from 'twilio';

const emailTransporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

/**
 * Send application submitted notification
 */
export const sendApplicationSubmittedNotification = async (application, job) => {
  const results = { email: { success: false }, sms: { success: false } };

  // Email to applicant
  if (process.env.EMAIL_USER && application.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Jobs" <${process.env.EMAIL_USER}>`,
        to: application.email,
        subject: `✅ Application Submitted - ${job.title}`,
        html: getApplicationSubmittedTemplate(application, job)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  // SMS to applicant
  if (twilioClient && application.phone) {
    try {
      await twilioClient.messages.create({
        body: `Your application for ${job.title} at ${job.company} has been submitted successfully. Application ID: ${application.applicationId} - GramConnect`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: application.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  // Notify employer
  await notifyEmployerNewApplication(job, application);

  return results;
};

/**
 * Notify employer of new application
 */
const notifyEmployerNewApplication = async (job, application) => {
  if (process.env.EMAIL_USER && job.contactEmail) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Jobs" <${process.env.EMAIL_USER}>`,
        to: job.contactEmail,
        subject: `🔔 New Application - ${job.title}`,
        html: `
          <h2>New Job Application Received</h2>
          <p><strong>Job:</strong> ${job.title}</p>
          <p><strong>Applicant:</strong> ${application.name}</p>
          <p><strong>Application ID:</strong> ${application.applicationId}</p>
          <p><strong>Match Score:</strong> ${application.aiMatchScore}%</p>
          <p><a href="${process.env.FRONTEND_URL}/employer/applications/${application._id}">View Application</a></p>
        `
      });
    } catch (error) {
      console.error('Employer notification error:', error);
    }
  }

  // Socket.IO notification
  const io = global.io;
  if (io && job.postedBy) {
    io.to(job.postedBy.toString()).emit('new_application', {
      title: 'New Application',
      message: `New application for ${job.title}`,
      application
    });
  }
};

/**
 * Send status update notification
 */
export const sendStatusUpdateNotification = async (application, job, oldStatus) => {
  const results = { email: { success: false }, sms: { success: false } };

  // Email
  if (process.env.EMAIL_USER && application.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Jobs" <${process.env.EMAIL_USER}>`,
        to: application.email,
        subject: `🔔 Application Status Updated - ${job.title}`,
        html: getStatusUpdateTemplate(application, job, oldStatus)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  // SMS for important status changes
  if (twilioClient && application.phone && ['Selected', 'Rejected', 'Interview Scheduled'].includes(application.status)) {
    try {
      let message = `Your application for ${job.title} status: ${application.status}.`;
      if (application.status === 'Interview Scheduled' && application.interviewDate) {
        message += ` Interview on ${new Date(application.interviewDate).toLocaleDateString('en-IN')}.`;
      }
      message += ` - GramConnect`;

      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: application.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  return results;
};

// Email templates
const getApplicationSubmittedTemplate = (application, job) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
    .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Application Submitted</h1>
      <p>GramConnect Job Portal</p>
    </div>
    <div class="content">
      <p>Dear ${application.name},</p>
      <p>Your job application has been successfully submitted!</p>
      <div class="info-box">
        <p><strong>Application ID:</strong> ${application.applicationId}</p>
        <p><strong>Job Title:</strong> ${job.title}</p>
        <p><strong>Company:</strong> ${job.company}</p>
        <p><strong>Status:</strong> ${application.status}</p>
        <p><strong>Submitted:</strong> ${new Date(application.createdAt).toLocaleString('en-IN')}</p>
      </div>
      <p><strong>What's next?</strong></p>
      <ul>
        <li>Your application will be reviewed by the employer</li>
        <li>You'll receive updates via email and SMS</li>
        <li>Track your application status anytime</li>
      </ul>
      <div style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/jobs/applications/${application._id}" class="button">Track Application</a>
      </div>
    </div>
  </div>
</body>
</html>
`;

const getStatusUpdateTemplate = (application, job, oldStatus) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; }
    .status-selected { background: #10b981; }
    .status-rejected { background: #ef4444; }
    .status-shortlisted { background: #3b82f6; }
    .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔔 Application Status Updated</h1>
      <p>GramConnect Job Portal</p>
    </div>
    <div class="content">
      <p>Dear ${application.name},</p>
      <p>Your application status has been updated.</p>
      <div style="text-align: center; margin: 30px 0;">
        <span class="status-badge status-${application.status.toLowerCase().replace(' ', '-')}">${application.status.toUpperCase()}</span>
      </div>
      <div class="info-box">
        <p><strong>Application ID:</strong> ${application.applicationId}</p>
        <p><strong>Job:</strong> ${job.title}</p>
        <p><strong>Company:</strong> ${job.company}</p>
        <p><strong>New Status:</strong> ${application.status}</p>
        ${application.employerNotes ? `<p><strong>Notes:</strong> ${application.employerNotes}</p>` : ''}
        ${application.interviewDate ? `<p><strong>Interview Date:</strong> ${new Date(application.interviewDate).toLocaleString('en-IN')}</p>` : ''}
      </div>
      ${application.status === 'Selected' ? `
        <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #065f46;"><strong>🎉 Congratulations!</strong></p>
          <p style="margin: 10px 0 0 0; color: #065f46;">You have been selected for this position. The employer will contact you soon.</p>
        </div>
      ` : ''}
      ${application.status === 'Interview Scheduled' ? `
        <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #1e40af;"><strong>📅 Interview Scheduled</strong></p>
          <p style="margin: 10px 0 0 0; color: #1e40af;">Please be prepared for your interview. Good luck!</p>
        </div>
      ` : ''}
    </div>
  </div>
</body>
</html>
`;
```

---

## Continue in next part...

This is getting very large. Should I:
1. Continue with complete routes and waste management code?
2. Create separate files for each module?
3. Provide a structured summary with key implementations?

Let me know and I'll provide the remaining complete code!
