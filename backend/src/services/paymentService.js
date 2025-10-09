import Razorpay from 'razorpay';
import crypto from 'crypto';

// Initialize Razorpay
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

/**
 * Create Razorpay order
 */
export const createPaymentOrder = async (amount, referenceNumber, notes = {}) => {
  if (!razorpay) {
    // Return mock order for testing without Razorpay
    console.warn('Razorpay not configured, returning mock order');
    return {
      id: `order_${Date.now()}`,
      amount: amount * 100,
      currency: 'INR',
      receipt: referenceNumber,
      status: 'created'
    };
  }

  try {
    const options = {
      amount: amount * 100, // Amount in paise
      currency: 'INR',
      receipt: referenceNumber,
      notes: {
        ...notes,
        purpose: 'Building Permit Fee'
      }
    };

    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    throw new Error('Failed to create payment order');
  }
};

/**
 * Verify Razorpay payment signature
 */
export const verifyPaymentSignature = (orderId, paymentId, signature) => {
  if (!process.env.RAZORPAY_KEY_SECRET) {
    // Skip verification if Razorpay not configured
    console.warn('Razorpay not configured, skipping signature verification');
    return true;
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  const body = orderId + '|' + paymentId;
  
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body.toString())
    .digest('hex');

  return expectedSignature === signature;
};

/**
 * Get payment details
 */
export const getPaymentDetails = async (paymentId) => {
  if (!razorpay) {
    // Return mock payment details
    console.warn('Razorpay not configured, returning mock payment details');
    return {
      id: paymentId,
      amount: 0,
      currency: 'INR',
      status: 'captured',
      method: 'card'
    };
  }

  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Razorpay fetch payment error:', error);
    throw new Error('Failed to fetch payment details');
  }
};

/**
 * Generate payment receipt
 */
export const generatePaymentReceipt = (permit) => {
  return {
    receiptNumber: `RCP-${permit.referenceNumber}-${Date.now()}`,
    permitReference: permit.referenceNumber,
    applicantName: permit.applicantName,
    amount: permit.payment.amount,
    transactionId: permit.payment.transactionId,
    paymentDate: permit.payment.paidAt,
    status: 'Paid',
    description: `Building Permit Fee for ${permit.buildingType} - ${permit.area}`
  };
};

/**
 * Process mock payment (for testing without Razorpay)
 */
export const processMockPayment = (amount, referenceNumber) => {
  return {
    success: true,
    orderId: `order_mock_${Date.now()}`,
    paymentId: `pay_mock_${Date.now()}`,
    signature: 'mock_signature',
    amount: amount,
    currency: 'INR',
    status: 'Success'
  };
};
