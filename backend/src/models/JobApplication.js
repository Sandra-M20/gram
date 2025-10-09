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

// Indexes (applicationId already indexed via unique: true)
jobApplicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
jobApplicationSchema.index({ applicant: 1 });
jobApplicationSchema.index({ job: 1, status: 1 });
jobApplicationSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('JobApplication', jobApplicationSchema);
