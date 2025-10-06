import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  certificateType: { 
    type: String, 
    enum: ['birth', 'death', 'income', 'residence', 'caste', 'community', 'nativity', 'other'],
    required: true 
  },
  purpose: { type: String, required: true },
  applicantDetails: {
    fullName: { type: String, required: true },
    fatherName: String,
    motherName: String,
    dateOfBirth: Date,
    address: String,
    ward: String,
    aadharNumber: String,
    rationCardNumber: String
  },
  documents: [{
    name: String,
    url: String,
    verified: { type: Boolean, default: false }
  }],
  aiVerificationStatus: {
    verified: { type: Boolean, default: false },
    confidence: Number,
    issues: [String]
  },
  status: { 
    type: String, 
    enum: ['submitted', 'documents_verified', 'under_review', 'approved', 'rejected', 'issued'],
    default: 'submitted'
  },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String,
  certificateNumber: String,
  issuedDate: Date,
  validUntil: Date,
  fee: { type: Number, default: 0 },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'paid', 'waived'],
    default: 'pending'
  },
  paymentId: String
}, { timestamps: true });

export default mongoose.model('Certificate', certificateSchema);
