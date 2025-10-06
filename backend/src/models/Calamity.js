import mongoose from 'mongoose';

const calamitySchema = new mongoose.Schema({
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { 
    type: String, 
    enum: ['flood', 'drought', 'crop_loss', 'storm', 'landslide', 'fire', 'other'],
    required: true 
  },
  location: {
    address: { type: String, required: true },
    ward: { type: String, required: true },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  description: { type: String, required: true },
  aiSummary: { type: String }, // AI-generated summary
  affectedArea: { type: String }, // in acres/hectares
  estimatedDamage: { type: Number }, // in rupees
  cropType: { type: String }, // for crop loss
  images: [{ type: String }], // image URLs
  weatherData: {
    temperature: Number,
    rainfall: Number,
    humidity: Number,
    windSpeed: Number
  },
  status: { 
    type: String, 
    enum: ['reported', 'under_review', 'verified', 'relief_provided', 'closed'],
    default: 'reported'
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reliefAmount: { type: Number },
  notes: [{ 
    text: String, 
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

export default mongoose.model('Calamity', calamitySchema);
