import mongoose from 'mongoose';

const wasteBinSchema = new mongoose.Schema({
  binId: {
    type: String,
    unique: true
  },
  location: {
    address: String,
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  ward: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['General', 'Recyclable', 'Organic', 'E-Waste'],
    default: 'General'
  },
  capacity: {
    type: Number,
    default: 100
  },
  currentLevel: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Normal', 'Half Full', 'Almost Full', 'Overflowing', 'Damaged'],
    default: 'Normal'
  },
  lastEmptied: Date,
  overflowReports: [{
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reportedAt: {
      type: Date,
      default: Date.now
    },
    photo: String,
    description: String
  }],
  maintenanceHistory: [{
    date: Date,
    type: String,
    notes: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, { timestamps: true });

// Generate unique bin ID
wasteBinSchema.pre('save', async function(next) {
  if (!this.binId) {
    const count = await mongoose.model('WasteBin').countDocuments();
    this.binId = `BIN${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Auto-update status based on level
wasteBinSchema.pre('save', function(next) {
  if (this.currentLevel >= 90) {
    this.status = 'Overflowing';
  } else if (this.currentLevel >= 75) {
    this.status = 'Almost Full';
  } else if (this.currentLevel >= 50) {
    this.status = 'Half Full';
  } else {
    this.status = 'Normal';
  }
  next();
});

// Indexes (binId already indexed via unique: true)
wasteBinSchema.index({ ward: 1, status: 1 });
wasteBinSchema.index({ 'location.coordinates': '2dsphere' });

export default mongoose.model('WasteBin', wasteBinSchema);
