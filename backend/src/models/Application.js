import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    seeker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'review', 'accepted', 'rejected'], default: 'pending' },
    coverLetter: { type: String },
    resumeUrl: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
