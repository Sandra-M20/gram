import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String, required: true },
  message: { type: String, required: true },
  language: { type: String, enum: ['en', 'ml'], default: 'en' },
  isBot: { type: Boolean, default: false },
  intent: String, // detected intent (e.g., 'complaint_status', 'job_search', 'certificate_info')
  entities: mongoose.Schema.Types.Mixed, // extracted entities
  confidence: Number,
  context: mongoose.Schema.Types.Mixed, // conversation context
  feedback: {
    helpful: Boolean,
    rating: Number
  }
}, { timestamps: true });

chatMessageSchema.index({ sessionId: 1, createdAt: -1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
