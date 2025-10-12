import twilio from 'twilio';
import nodemailer from 'nodemailer';
import OTP from '../models/OTP.js';

let twilioClient = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  console.warn('⚠️ Twilio setup error in otpService:', error.message);
}

const emailTransporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOTP = async (identifier, type, purpose = 'verification') => {
  try {
    // Delete any existing OTPs for this identifier
    await OTP.deleteMany({ identifier, purpose });

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to database
    await OTP.create({ identifier, otp, type, purpose, expiresAt });

    if (type === 'sms' && twilioClient) {
      // Send SMS via Twilio
      await twilioClient.messages.create({
        body: `Your GramConnect OTP is: ${otp}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: identifier
      });
    } else if (type === 'email') {
      // Send Email
      await emailTransporter.sendMail({
        from: process.env.EMAIL_USER,
        to: identifier,
        subject: 'GramConnect - OTP Verification',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #0b5ed7;">GramConnect - OTP Verification</h2>
            <p>Your One-Time Password (OTP) for ${purpose} is:</p>
            <div style="background: #f0f0f0; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
              ${otp}
            </div>
            <p>This OTP is valid for 10 minutes.</p>
            <p style="color: #666; font-size: 12px;">If you didn't request this OTP, please ignore this email.</p>
          </div>
        `
      });
    }

    return { success: true, message: 'OTP sent successfully' };
  } catch (error) {
    console.error('OTP send error:', error);
    return { success: false, message: 'Failed to send OTP' };
  }
};

export const verifyOTP = async (identifier, otp, purpose = 'verification') => {
  try {
    const otpRecord = await OTP.findOne({ 
      identifier, 
      otp, 
      purpose,
      verified: false,
      expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
      // Increment attempts
      await OTP.updateOne(
        { identifier, purpose },
        { $inc: { attempts: 1 } }
      );
      return { success: false, message: 'Invalid or expired OTP' };
    }

    // Mark as verified
    otpRecord.verified = true;
    await otpRecord.save();

    return { success: true, message: 'OTP verified successfully' };
  } catch (error) {
    console.error('OTP verify error:', error);
    return { success: false, message: 'OTP verification failed' };
  }
};

export const resendOTP = async (identifier, type, purpose = 'verification') => {
  const lastOTP = await OTP.findOne({ identifier, purpose }).sort({ createdAt: -1 });
  
  if (lastOTP && lastOTP.attempts >= 5) {
    return { success: false, message: 'Too many attempts. Please try again later.' };
  }

  return sendOTP(identifier, type, purpose);
};
