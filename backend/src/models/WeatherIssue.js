import mongoose from 'mongoose';

const weatherIssueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  issueType: {
    type: String,
    required: true,
    enum: ['Flooding', 'Waterlogging', 'Tree Fall', 'Road Blockage', 'Power Outage', 'Drainage Issue', 'Other']
  },
  severity: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  location: {
    type: String,
    required: true
  },
  ward: {
    type: String
  },
  coordinates: {
    lat: Number,
    lng: Number
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['reported', 'acknowledged', 'in_progress', 'resolved', 'closed'],
    default: 'reported'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: {
    type: Date
  },
  remarks: {
    type: String
  },
  affectedPeople: {
    type: Number,
    default: 0
  },
  priority: {
    type: Number,
    default: 3 // 1=highest, 5=lowest
  }
}, { timestamps: true });

// Indexes for efficient querying
weatherIssueSchema.index({ status: 1, createdAt: -1 });
weatherIssueSchema.index({ ward: 1, status: 1 });
weatherIssueSchema.index({ reportedBy: 1 });
weatherIssueSchema.index({ coordinates: '2dsphere' });

export default mongoose.model('WeatherIssue', weatherIssueSchema);
