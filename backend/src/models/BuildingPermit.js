import mongoose from 'mongoose';

const buildingPermitSchema = new mongoose.Schema(
  {
    referenceNumber: {
      type: String,
      unique: true
    },
    applicantName: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    address: {
      type: String,
      required: true
    },
    ward: {
      type: String,
      required: true
    },
    buildingType: {
      type: String,
      required: true,
      enum: ['Residential', 'Commercial', 'Industrial', 'Agricultural', 'Mixed Use', 'Others']
    },
    area: {
      type: String,
      required: true
    },
    purpose: {
      type: String,
      required: true
    },
    documents: [{
      name: String,
      path: String,
      type: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }],
    location: {
      address: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Approved', 'Rejected', 'Payment Pending', 'Completed'],
      default: 'Submitted'
    },
    remarks: {
      type: String
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    payment: {
      amount: {
        type: Number,
        default: 0
      },
      transactionId: String,
      orderId: String,
      status: {
        type: String,
        enum: ['Pending', 'Success', 'Failed'],
        default: 'Pending'
      },
      paidAt: Date,
      receiptUrl: String
    },
    statusHistory: [{
      status: String,
      remarks: String,
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      updatedAt: {
        type: Date,
        default: Date.now
      }
    }],
    aiValidation: {
      valid: Boolean,
      issues: [String],
      riskScore: Number,
      suggestions: [String],
      validatedAt: Date
    },
    approvalDate: Date,
    completionDate: Date,
    certificateUrl: String,
    processingDays: Number,
    notificationsSent: {
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: false }
    }
  },
  { timestamps: true }
);

// Generate unique reference number
buildingPermitSchema.pre('save', async function(next) {
  if (!this.referenceNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('BuildingPermit').countDocuments();
    this.referenceNumber = `BP-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Calculate processing days when completed
buildingPermitSchema.pre('save', function(next) {
  if (this.status === 'Completed' && !this.completionDate) {
    this.completionDate = new Date();
    const days = (this.completionDate - this.createdAt) / (1000 * 60 * 60 * 24);
    this.processingDays = Math.round(days * 10) / 10;
  }
  if (this.status === 'Approved' && !this.approvalDate) {
    this.approvalDate = new Date();
  }
  next();
});

// Indexes for efficient querying (referenceNumber already indexed via unique: true)
buildingPermitSchema.index({ phone: 1 });
buildingPermitSchema.index({ ward: 1, status: 1 });
buildingPermitSchema.index({ status: 1, createdAt: -1 });
buildingPermitSchema.index({ assignedOfficer: 1 });
buildingPermitSchema.index({ 'location.coordinates': '2dsphere' });

export default mongoose.model('BuildingPermit', buildingPermitSchema);
