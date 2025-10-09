import mongoose from 'mongoose';

const weatherHistorySchema = new mongoose.Schema({
  location: {
    type: String,
    required: true
  },
  ward: {
    type: String
  },
  temperature: {
    type: Number,
    required: true
  },
  feelsLike: {
    type: Number
  },
  humidity: {
    type: Number,
    required: true
  },
  windSpeed: {
    type: Number,
    required: true
  },
  windDirection: {
    type: Number
  },
  pressure: {
    type: Number
  },
  condition: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  rainfall: {
    type: Number,
    default: 0
  },
  rainfallChance: {
    type: Number,
    default: 0
  },
  icon: {
    type: String
  },
  recordedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for efficient querying
weatherHistorySchema.index({ location: 1, recordedAt: -1 });
weatherHistorySchema.index({ ward: 1, recordedAt: -1 });
weatherHistorySchema.index({ recordedAt: -1 });

// TTL index to auto-delete records older than 30 days
weatherHistorySchema.index({ recordedAt: 1 }, { expireAfterSeconds: 2592000 });

export default mongoose.model('WeatherHistory', weatherHistorySchema);
