import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  paymentType: { 
    type: String, 
    enum: ['property_tax', 'water_charge', 'building_permit', 'certificate_fee', 'waste_fee', 'other'],
    required: true 
  },
  relatedTo: {
    model: { type: String, enum: ['Certificate', 'BuildingPermit', 'Waste', 'Other'] },
    id: mongoose.Schema.Types.ObjectId
  },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['online', 'upi', 'card', 'netbanking', 'cash', 'cheque'],
    default: 'online'
  },
  transactionId: String,
  gatewayResponse: mongoose.Schema.Types.Mixed,
  receiptNumber: String,
  paidAt: Date,
  refundedAt: Date,
  refundAmount: Number
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);
