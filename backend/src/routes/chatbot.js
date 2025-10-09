import express from 'express';
import ChatMessage from '../models/ChatMessage.js';
import { chatWithCoco } from '../services/aiService.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Chat with Coco
router.post('/chat', async (req, res) => {
  try {
    const { message, language = 'en', sessionId } = req.body;
    const userId = req.user?._id;

    if (!message || !sessionId) {
      return res.status(400).json({ message: 'Message and sessionId required' });
    }

    // Save user message
    await ChatMessage.create({
      user: userId,
      sessionId,
      message,
      language,
      isBot: false
    });

    // Get conversation context
    const recentMessages = await ChatMessage.find({ sessionId })
      .sort({ createdAt: -1 })
      .limit(5);

    const context = {
      userId,
      recentMessages: recentMessages.map(m => ({ message: m.message, isBot: m.isBot }))
    };

    // Get AI response
    const aiResponse = await chatWithCoco(message, language, context);

    // Save bot response
    const botMessage = await ChatMessage.create({
      user: userId,
      sessionId,
      message: aiResponse.response,
      language,
      isBot: true,
      intent: aiResponse.intent,
      confidence: aiResponse.confidence || 0.8
    });

    res.json({
      message: aiResponse.response,
      intent: aiResponse.intent,
      language: aiResponse.language,
      messageId: botMessage._id
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      message: language === 'ml' 
        ? 'ക്ഷമിക്കണം, എനിക്ക് ഇപ്പോൾ പ്രതികരിക്കാൻ കഴിയുന്നില്ല.'
        : 'Sorry, I am having trouble responding right now.',
      error: error.message 
    });
  }
});

// Get chat history
router.get('/history/:sessionId', async (req, res) => {
  try {
    const messages = await ChatMessage.find({ 
      sessionId: req.params.sessionId 
    })
    .sort({ createdAt: 1 })
    .limit(50);

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch history', error: error.message });
  }
});

// Provide feedback on message
router.post('/feedback/:messageId', protect, async (req, res) => {
  try {
    const { helpful, rating } = req.body;

    const message = await ChatMessage.findByIdAndUpdate(
      req.params.messageId,
      { feedback: { helpful, rating } },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message: 'Feedback recorded', data: message });
  } catch (error) {
    res.status(400).json({ message: 'Feedback failed', error: error.message });
  }
});

// Get chatbot analytics
router.get('/analytics', protect, async (req, res) => {
  try {
    const totalChats = await ChatMessage.countDocuments({ isBot: false });
    const byIntent = await ChatMessage.aggregate([
      { $match: { isBot: true, intent: { $exists: true } } },
      { $group: { _id: '$intent', count: { $sum: 1 } } }
    ]);
    const byLanguage = await ChatMessage.aggregate([
      { $group: { _id: '$language', count: { $sum: 1 } } }
    ]);
    const avgConfidence = await ChatMessage.aggregate([
      { $match: { isBot: true, confidence: { $exists: true } } },
      { $group: { _id: null, avg: { $avg: '$confidence' } } }
    ]);

    res.json({
      totalChats,
      byIntent,
      byLanguage,
      avgConfidence: avgConfidence[0]?.avg || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Analytics failed', error: error.message });
  }
});

export default router;
