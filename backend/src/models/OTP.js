import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  identifier: { type: String, required: true }, // phone or email
  otp: { type: String, required: true },
  type: { type: String, enum: ['email', 'sms'], required: true },
  purpose: { type: String, enum: ['registration', 'login', 'password_reset', 'verification'], required: true },
  verified: { type: Boolean, default: false },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('OTP', otpSchema);
