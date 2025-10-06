import mongoose from 'mongoose';

const buildingPermitSchema = new mongoose.Schema(
  {
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    address: { type: String, required: true },
    ward: { type: String },
    planUrl: { type: String },
    status: { type: String, enum: ['submitted', 'under_review', 'approved', 'rejected'], default: 'submitted' },
    notes: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('BuildingPermit', buildingPermitSchema);
