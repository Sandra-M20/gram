import mongoose from 'mongoose';

const wasteRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    unique: true
  },
  citizen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  ward: {
    type: String,
    required: true
  },
  location: {
    address: String,
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  wasteType: {
    type: String,
    required: true,
    enum: ['Household', 'Recyclable', 'Organic', 'E-Waste', 'Hazardous', 'Construction', 'Medical', 'Mixed']
  },
  quantity: {
    type: String,
    enum: ['Small', 'Medium', 'Large', 'Very Large']
  },
  photos: [{
    type: String
  }],
  scheduledDate: {
    type: Date,
    required: true
  },
  preferredTime: {
    type: String,
    enum: ['Morning (6-10 AM)', 'Afternoon (10 AM-2 PM)', 'Evening (2-6 PM)']
  },
  status: {
    type: String,
    enum: ['Pending', 'Scheduled', 'In Progress', 'Collected', 'Cancelled'],
    default: 'Pending'
  },
  assignedOfficer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedVehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WasteVehicle'
  },
  collectedAt: Date,
  notes: String,
  feedback: {
    rating: Number,
    comment: String,
    submittedAt: Date
  },
  notificationsSent: {
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false }
  }
}, { timestamps: true });

// Generate unique request ID
wasteRequestSchema.pre('save', async function(next) {
  if (!this.requestId) {
    const count = await mongoose.model('WasteRequest').countDocuments();
    this.requestId = `WR${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Indexes (requestId already indexed via unique: true)
wasteRequestSchema.index({ citizen: 1 });
wasteRequestSchema.index({ ward: 1, status: 1 });
wasteRequestSchema.index({ status: 1, scheduledDate: 1 });
wasteRequestSchema.index({ 'location.coordinates': '2dsphere' });

export default mongoose.model('WasteRequest', wasteRequestSchema);
