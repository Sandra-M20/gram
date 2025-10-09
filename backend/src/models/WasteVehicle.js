import mongoose from 'mongoose';

const wasteVehicleSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    unique: true
  },
  vehicleType: {
    type: String,
    enum: ['Truck', 'Van', 'Auto', 'Tractor'],
    default: 'Truck'
  },
  capacity: {
    type: Number,
    default: 1000
  },
  ward: {
    type: String,
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  currentLocation: {
    coordinates: {
      lat: Number,
      lng: Number
    },
    updatedAt: Date
  },
  status: {
    type: String,
    enum: ['Available', 'On Route', 'Collecting', 'Full', 'Maintenance'],
    default: 'Available'
  },
  currentRoute: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WasteRequest'
  }],
  todayCollections: {
    type: Number,
    default: 0
  },
  lastMaintenance: Date,
  nextMaintenance: Date
}, { timestamps: true });

// Indexes (vehicleNumber already indexed via unique: true)
wasteVehicleSchema.index({ ward: 1, status: 1 });
wasteVehicleSchema.index({ 'currentLocation.coordinates': '2dsphere' });

export default mongoose.model('WasteVehicle', wasteVehicleSchema);
