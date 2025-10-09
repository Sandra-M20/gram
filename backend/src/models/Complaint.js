import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true
    },
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: false
    },
    ward: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      enum: ['waste', 'water', 'electricity', 'road', 'public_works', 'street_light', 'drainage', 'others'],
      default: 'others'
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    photos: [{
      type: String
    }],
    location: {
      address: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: [{
      message: String,
      addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      addedAt: {
        type: Date,
        default: Date.now
      }
    }],
    timeline: [{
      status: String,
      message: String,
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      updatedAt: {
        type: Date,
        default: Date.now
      }
    }],
    aiSuggestion: {
      category: String,
      confidence: Number,
      urgency: String
    },
    notificationsSent: {
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: false }
    },
    resolvedAt: Date,
    resolutionTime: Number, // in hours
    feedback: {
      rating: Number,
      comment: String,
      submittedAt: Date
    }
  },
  { timestamps: true }
);

// Generate unique complaint ID
complaintSchema.pre('save', async function(next) {
  if (!this.complaintId) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.complaintId = `CMP${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

// Calculate resolution time when resolved
complaintSchema.pre('save', function(next) {
  if (this.status === 'Resolved' && !this.resolvedAt) {
    this.resolvedAt = new Date();
    const hours = (this.resolvedAt - this.createdAt) / (1000 * 60 * 60);
    this.resolutionTime = Math.round(hours * 10) / 10;
  }
  next();
});

// Indexes for efficient querying (complaintId already indexed via unique: true)
complaintSchema.index({ phone: 1 });
complaintSchema.index({ ward: 1, status: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ assignedTo: 1 });
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ 'location.coordinates': '2dsphere' });

export default mongoose.model('Complaint', complaintSchema);
