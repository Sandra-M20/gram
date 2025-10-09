import express from 'express';
import Payment from '../models/Payment.js';
import { protect, authorize } from '../middleware/auth.js';
import { notifyPaymentSuccess } from '../services/notificationService.js';

const router = express.Router();

// Get all payments
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    
    if (req.user.role === 'citizen') {
      filter.user = req.user._id;
    }

    const { status, paymentType } = req.query;
    if (status) filter.status = status;
    if (paymentType) filter.paymentType = paymentType;

    const payments = await Payment.find(filter)
      .populate('user', 'name phone email')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single payment
router.get('/:id', protect, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('user', 'name phone email');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Check authorization
    if (req.user.role === 'citizen' && payment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create payment
router.post('/', protect, async (req, res) => {
  try {
    const paymentData = {
      ...req.body,
      user: req.user._id,
      receiptNumber: `RCP${Date.now()}`
    };

    const payment = await Payment.create(paymentData);
    res.status(201).json(payment);
  } catch (error) {
    res.status(400).json({ message: 'Payment creation failed', error: error.message });
  }
});

// Update payment status (simulate payment gateway callback)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status, transactionId, gatewayResponse } = req.body;

    const payment = await Payment.findById(req.params.id).populate('user');
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    payment.status = status;
    if (transactionId) payment.transactionId = transactionId;
    if (gatewayResponse) payment.gatewayResponse = gatewayResponse;

    if (status === 'completed') {
      payment.paidAt = new Date();
      await notifyPaymentSuccess(payment, payment.user);
    }

    await payment.save();
    res.json(payment);
  } catch (error) {
    res.status(400).json({ message: 'Update failed', error: error.message });
  }
});

// Process refund
router.post('/:id/refund', protect, authorize('admin'), async (req, res) => {
  try {
    const { refundAmount } = req.body;

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({ message: 'Can only refund completed payments' });
    }

    payment.status = 'refunded';
    payment.refundAmount = refundAmount || payment.amount;
    payment.refundedAt = new Date();

    await payment.save();
    res.json(payment);
  } catch (error) {
    res.status(400).json({ message: 'Refund failed', error: error.message });
  }
});

// Get payment analytics
router.get('/analytics/summary', protect, authorize('officer', 'admin'), async (req, res) => {
  try {
    const total = await Payment.countDocuments();
    const totalAmount = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const byType = await Payment.aggregate([
      { $group: { _id: '$paymentType', count: { $sum: 1 }, total: { $sum: '$amount' } } }
    ]);
    const byStatus = await Payment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      total,
      totalAmount: totalAmount[0]?.total || 0,
      byType,
      byStatus
    });
  } catch (error) {
    res.status(500).json({ message: 'Analytics failed', error: error.message });
  }
});

export default router;
