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
  employer: {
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

// Indexes (jobId already indexed via unique: true)
jobSchema.index({ category: 1, status: 1 });
jobSchema.index({ ward: 1, status: 1 });
jobSchema.index({ employer: 1 });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ title: 'text', description: 'text', skills: 'text' });

export default mongoose.model('Job', jobSchema);
