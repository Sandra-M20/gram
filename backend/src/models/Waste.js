import mongoose from 'mongoose';

const wastePickupSchema = new mongoose.Schema(
  {
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    address: { type: String, required: true },
    ward: { type: String },
    date: { type: Date, required: true },
    status: { type: String, enum: ['scheduled', 'picked', 'missed'], default: 'scheduled' }
  },
  { timestamps: true }
);

const wasteBinSchema = new mongoose.Schema(
  {
    location: { type: String, required: true },
    ward: { type: String },
    lat: { type: Number },
    lng: { type: Number },
    fillLevel: { type: Number, min: 0, max: 100, default: 0 }
  },
  { timestamps: true }
);

export const WastePickup = mongoose.model('WastePickup', wastePickupSchema);
export const WasteBin = mongoose.model('WasteBin', wasteBinSchema);
