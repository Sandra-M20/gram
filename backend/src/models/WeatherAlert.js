import mongoose from 'mongoose';

const weatherAlertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Heavy Rainfall', 'Cyclone Warning', 'Flood Alert', 'Heatwave', 'Public Advisory', 'Thunderstorm', 'Other']
  },
  severity: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'severe']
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
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  validTill: {
    type: Date,
    required: true
  },
  image: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notificationsSent: {
    sms: { type: Boolean, default: false },
    email: { type: Boolean, default: false },
    push: { type: Boolean, default: false }
  },
  affectedUsers: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Index for efficient querying
weatherAlertSchema.index({ validTill: 1, isActive: 1 });
weatherAlertSchema.index({ ward: 1, createdAt: -1 });
weatherAlertSchema.index({ severity: 1 });

// Auto-deactivate expired alerts
weatherAlertSchema.pre('find', function() {
  this.where({ validTill: { $gte: new Date() } });
});

export default mongoose.model('WeatherAlert', weatherAlertSchema);
