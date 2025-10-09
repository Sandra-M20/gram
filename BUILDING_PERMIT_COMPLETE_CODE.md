# 🏗️ Complete Building Permit System - Full Implementation Code

## This document contains ALL the code files needed for the building permit system

---

## 📁 Backend Files

### 1. AI Validation Service
**File:** `backend/src/services/permitAIService.js`

```javascript
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize AI clients
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * AI-based document and area validation
 */
export const validatePermitApplication = async (permitData) => {
  try {
    if (openai) {
      return await validateWithOpenAI(permitData);
    }
    
    if (genAI) {
      return await validateWithGemini(permitData);
    }
    
    return validateWithRules(permitData);
  } catch (error) {
    console.error('AI validation error:', error);
    return validateWithRules(permitData);
  }
};

/**
 * Validate using OpenAI
 */
const validateWithOpenAI = async (permitData) => {
  try {
    const prompt = `You are a building permit validation AI for Kerala Panchayat. Analyze this permit application:

Building Type: ${permitData.buildingType}
Area: ${permitData.area}
Purpose: ${permitData.purpose}
Ward: ${permitData.ward}
Documents: ${permitData.documents?.map(d => d.name).join(', ') || 'None'}

Validate:
1. Area-to-land-ratio compliance (Kerala building rules)
2. Document completeness (blueprint, ownership, tax receipt, NOC)
3. Building type appropriateness for stated purpose
4. Potential issues or missing documents

Respond with JSON only:
{
  "valid": true/false,
  "issues": ["issue1", "issue2"],
  "riskScore": 0-1,
  "suggestions": ["suggestion1", "suggestion2"],
  "missingDocuments": ["doc1", "doc2"],
  "complianceNotes": "brief notes"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a building permit validation expert for Kerala, India. Provide accurate compliance checks based on Kerala Panchayat building rules.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 500
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return {
      ...result,
      validatedAt: new Date(),
      aiProvider: 'openai'
    };
  } catch (error) {
    console.error('OpenAI validation error:', error);
    throw error;
  }
};

/**
 * Validate using Gemini
 */
const validateWithGemini = async (permitData) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `Validate this building permit application for Kerala Panchayat:

Building Type: ${permitData.buildingType}
Area: ${permitData.area}
Purpose: ${permitData.purpose}
Documents: ${permitData.documents?.map(d => d.name).join(', ') || 'None'}

Respond with JSON only:
{"valid": true/false, "issues": [], "riskScore": 0-1, "suggestions": [], "missingDocuments": []}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        ...parsed,
        validatedAt: new Date(),
        aiProvider: 'gemini'
      };
    }

    throw new Error('Failed to parse Gemini response');
  } catch (error) {
    console.error('Gemini validation error:', error);
    throw error;
  }
};

/**
 * Rule-based validation (fallback)
 */
const validateWithRules = (permitData) => {
  const issues = [];
  const suggestions = [];
  const missingDocuments = [];
  let riskScore = 0;

  // Required documents
  const requiredDocs = ['blueprint', 'ownership', 'tax receipt', 'noc'];
  const uploadedDocs = permitData.documents?.map(d => d.name.toLowerCase()) || [];

  requiredDocs.forEach(doc => {
    const found = uploadedDocs.some(uploaded => uploaded.includes(doc));
    if (!found) {
      missingDocuments.push(doc);
      issues.push(`Missing ${doc} document`);
      riskScore += 0.15;
    }
  });

  // Area validation
  const areaMatch = permitData.area.match(/(\d+)/);
  if (areaMatch) {
    const areaSqft = parseInt(areaMatch[0]);
    
    if (permitData.buildingType === 'Residential' && areaSqft > 5000) {
      suggestions.push('Large residential area may require additional approvals');
      riskScore += 0.1;
    }
    
    if (permitData.buildingType === 'Commercial' && areaSqft > 10000) {
      suggestions.push('Commercial building over 10,000 sqft requires environmental clearance');
      riskScore += 0.15;
    }
  }

  // Purpose validation
  if (!permitData.purpose || permitData.purpose.length < 10) {
    issues.push('Purpose description is too brief');
    riskScore += 0.1;
  }

  const valid = issues.length === 0 && missingDocuments.length === 0;

  return {
    valid,
    issues,
    riskScore: Math.min(riskScore, 1),
    suggestions,
    missingDocuments,
    complianceNotes: valid ? 'Application appears complete' : 'Please address the issues mentioned',
    validatedAt: new Date(),
    aiProvider: 'rules'
  };
};

/**
 * Calculate permit fee based on building type and area
 */
export const calculatePermitFee = (buildingType, area) => {
  const areaMatch = area.match(/(\d+)/);
  const areaSqft = areaMatch ? parseInt(areaMatch[0]) : 0;

  const baseRates = {
    'Residential': 5,
    'Commercial': 10,
    'Industrial': 15,
    'Agricultural': 3,
    'Mixed Use': 8,
    'Others': 5
  };

  const rate = baseRates[buildingType] || 5;
  const baseFee = areaSqft * rate;
  
  // Add processing fee
  const processingFee = 500;
  
  // Add GST (18%)
  const subtotal = baseFee + processingFee;
  const gst = subtotal * 0.18;
  
  return {
    baseFee,
    processingFee,
    gst: Math.round(gst),
    total: Math.round(subtotal + gst)
  };
};

/**
 * Suggest optimal building category
 */
export const suggestBuildingCategory = async (purpose) => {
  const keywords = {
    'Residential': ['house', 'home', 'residence', 'apartment', 'villa', 'flat'],
    'Commercial': ['shop', 'store', 'office', 'business', 'commercial', 'retail'],
    'Industrial': ['factory', 'warehouse', 'industrial', 'manufacturing', 'plant'],
    'Agricultural': ['farm', 'agricultural', 'barn', 'storage', 'cattle'],
    'Mixed Use': ['mixed', 'residential commercial', 'shop house']
  };

  const purposeLower = purpose.toLowerCase();
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => purposeLower.includes(word))) {
      return {
        suggested: category,
        confidence: 0.8,
        reason: `Purpose mentions "${words.find(w => purposeLower.includes(w))}"`
      };
    }
  }

  return {
    suggested: 'Others',
    confidence: 0.3,
    reason: 'Unable to determine specific category'
  };
};
```

---

### 2. Notification Service
**File:** `backend/src/services/permitNotificationService.js`

```javascript
import nodemailer from 'nodemailer';
import twilio from 'twilio';

// Email transporter
const emailTransporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Twilio client
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

/**
 * Send permit application submitted notification
 */
export const sendPermitSubmittedNotification = async (permit) => {
  const results = {
    email: { success: false },
    sms: { success: false },
    push: { success: false }
  };

  // Email
  if (process.env.EMAIL_USER && permit.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Permits" <${process.env.EMAIL_USER}>`,
        to: permit.email,
        subject: `✅ Building Permit Application Submitted - ${permit.referenceNumber}`,
        html: getSubmittedEmailTemplate(permit)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  // SMS
  if (twilioClient && permit.phone) {
    try {
      await twilioClient.messages.create({
        body: `Your building permit application ${permit.referenceNumber} has been submitted successfully. Track status at: ${process.env.FRONTEND_URL}/permits/track - GramConnect`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: permit.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  // Push notification
  const io = global.io;
  if (io) {
    io.emit('permit_submitted', {
      title: 'New Permit Application',
      message: `New building permit ${permit.referenceNumber} submitted in Ward ${permit.ward}`,
      permit
    });
    results.push.success = true;
  }

  return results;
};

/**
 * Send status update notification
 */
export const sendPermitStatusUpdateNotification = async (permit, oldStatus) => {
  const results = {
    email: { success: false },
    sms: { success: false },
    push: { success: false }
  };

  // Email
  if (process.env.EMAIL_USER && permit.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Permits" <${process.env.EMAIL_USER}>`,
        to: permit.email,
        subject: `🔔 Permit Status Updated - ${permit.referenceNumber}`,
        html: getStatusUpdateEmailTemplate(permit, oldStatus)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  // SMS (only for important status changes)
  if (twilioClient && permit.phone && ['Approved', 'Rejected', 'Payment Pending'].includes(permit.status)) {
    try {
      let message = `Your building permit ${permit.referenceNumber} is now ${permit.status}.`;
      
      if (permit.status === 'Approved' || permit.status === 'Payment Pending') {
        message += ` Please complete payment of ₹${permit.payment.amount} to proceed.`;
      }
      
      message += ` - GramConnect`;

      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: permit.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  // Push notification
  const io = global.io;
  if (io) {
    io.emit('permit_status_updated', {
      title: 'Permit Status Updated',
      message: `Permit ${permit.referenceNumber} status: ${permit.status}`,
      permit
    });
    results.push.success = true;
  }

  return results;
};

/**
 * Send payment success notification
 */
export const sendPaymentSuccessNotification = async (permit) => {
  const results = {
    email: { success: false },
    sms: { success: false }
  };

  // Email with receipt
  if (process.env.EMAIL_USER && permit.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Permits" <${process.env.EMAIL_USER}>`,
        to: permit.email,
        subject: `✅ Payment Successful - ${permit.referenceNumber}`,
        html: getPaymentSuccessEmailTemplate(permit)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  // SMS
  if (twilioClient && permit.phone) {
    try {
      await twilioClient.messages.create({
        body: `Payment of ₹${permit.payment.amount} for permit ${permit.referenceNumber} successful. Transaction ID: ${permit.payment.transactionId}. Download certificate at: ${process.env.FRONTEND_URL}/permits/${permit._id}/certificate - GramConnect`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: permit.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  return results;
};

// Email templates
const getSubmittedEmailTemplate = (permit) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .ref-number { font-size: 24px; font-weight: bold; color: #667eea; margin: 20px 0; }
    .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
    .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Application Submitted</h1>
      <p>GramConnect - Kerala Panchayat Portal</p>
    </div>
    <div class="content">
      <p>Dear ${permit.applicantName},</p>
      <p>Your building permit application has been successfully submitted.</p>
      <div class="ref-number">Reference: ${permit.referenceNumber}</div>
      <div class="info-box">
        <p><strong>📋 Building Type:</strong> ${permit.buildingType}</p>
        <p><strong>📏 Area:</strong> ${permit.area}</p>
        <p><strong>📍 Ward:</strong> ${permit.ward}</p>
        <p><strong>📝 Purpose:</strong> ${permit.purpose}</p>
        <p><strong>📅 Submitted:</strong> ${new Date(permit.createdAt).toLocaleString('en-IN')}</p>
        <p><strong>⏱️ Status:</strong> <span style="color: #f59e0b; font-weight: bold;">${permit.status}</span></p>
      </div>
      <p><strong>What happens next?</strong></p>
      <ul>
        <li>Your application will be reviewed by our team</li>
        <li>An officer will be assigned within 2-3 working days</li>
        <li>You'll receive updates via SMS and email</li>
        <li>Track your application status anytime</li>
      </ul>
      <div style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/permits/track?ref=${permit.referenceNumber}" class="button">Track Application</a>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} GramConnect - Kerala Panchayat Portal</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

const getStatusUpdateEmailTemplate = (permit, oldStatus) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; margin: 10px 0; }
    .status-approved { background: #10b981; }
    .status-rejected { background: #ef4444; }
    .status-pending { background: #f59e0b; }
    .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
    .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔔 Status Updated</h1>
      <p>GramConnect - Kerala Panchayat Portal</p>
    </div>
    <div class="content">
      <p>Dear ${permit.applicantName},</p>
      <p>Your building permit application status has been updated.</p>
      <div style="text-align: center; margin: 30px 0;">
        <span class="status-badge status-${permit.status.toLowerCase().replace(' ', '-')}">${permit.status.toUpperCase()}</span>
      </div>
      <div class="info-box">
        <p><strong>📋 Reference:</strong> ${permit.referenceNumber}</p>
        <p><strong>⏱️ New Status:</strong> ${permit.status}</p>
        ${permit.remarks ? `<p><strong>💬 Remarks:</strong> ${permit.remarks}</p>` : ''}
        ${permit.assignedOfficer ? `<p><strong>👤 Assigned Officer:</strong> ${permit.assignedOfficer.name || 'Officer'}</p>` : ''}
      </div>
      ${permit.status === 'Approved' || permit.status === 'Payment Pending' ? `
        <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #065f46;"><strong>✅ Your application has been approved!</strong></p>
          <p style="margin: 10px 0 0 0; color: #065f46;">Please complete the payment of ₹${permit.payment.amount} to receive your permit certificate.</p>
        </div>
        <div style="text-align: center;">
          <a href="${process.env.FRONTEND_URL}/permits/${permit._id}/pay" class="button">Make Payment</a>
        </div>
      ` : ''}
      ${permit.status === 'Rejected' ? `
        <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #991b1b;"><strong>❌ Application Rejected</strong></p>
          <p style="margin: 10px 0 0 0; color: #991b1b;">Please contact our office for more information or reapply with corrected documents.</p>
        </div>
      ` : ''}
    </div>
  </div>
</body>
</html>
`;

const getPaymentSuccessEmailTemplate = (permit) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .info-box { background: white; padding: 20px; border-left: 4px solid #10b981; margin: 20px 0; border-radius: 5px; }
    .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Payment Successful</h1>
      <p>GramConnect - Kerala Panchayat Portal</p>
    </div>
    <div class="content">
      <p>Dear ${permit.applicantName},</p>
      <p>Your payment has been received successfully!</p>
      <div class="info-box">
        <p><strong>📋 Reference:</strong> ${permit.referenceNumber}</p>
        <p><strong>💰 Amount Paid:</strong> ₹${permit.payment.amount}</p>
        <p><strong>🔖 Transaction ID:</strong> ${permit.payment.transactionId}</p>
        <p><strong>📅 Payment Date:</strong> ${new Date(permit.payment.paidAt).toLocaleString('en-IN')}</p>
      </div>
      <p>Your building permit certificate is now ready for download.</p>
      <div style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/permits/${permit._id}/certificate" class="button">Download Certificate</a>
      </div>
    </div>
  </div>
</body>
</html>
`;
```

---

### 3. Payment Service (Razorpay)
**File:** `backend/src/services/paymentService.js`

```javascript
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
    throw new Error('Razorpay not configured');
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
    throw new Error('Razorpay not configured');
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
```

---

### 4. PDF Certificate Generator
**File:** `backend/src/services/certificateService.js`

```javascript
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate building permit certificate PDF
 */
export const generatePermitCertificate = async (permit) => {
  return new Promise((resolve, reject) => {
    try {
      const filename = `permit-certificate-${permit.referenceNumber}.pdf`;
      const filepath = path.join(__dirname, '../../uploads/certificates', filename);

      // Ensure directory exists
      const dir = path.dirname(filepath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const stream = fs.createWriteStream(filepath);

      doc.pipe(stream);

      // Header
      doc
        .fontSize(24)
        .fillColor('#667eea')
        .text('BUILDING PERMIT CERTIFICATE', { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(14)
        .fillColor('#333')
        .text('GramConnect - Kerala Panchayat Portal', { align: 'center' })
        .moveDown(2);

      // Certificate border
      doc
        .rect(40, 120, doc.page.width - 80, doc.page.height - 240)
        .stroke('#667eea');

      // Certificate content
      doc
        .fontSize(12)
        .fillColor('#333')
        .text(`Reference Number: ${permit.referenceNumber}`, 60, 150)
        .moveDown(1);

      doc
        .text(`This is to certify that the building permit application submitted by:`)
        .moveDown(0.5);

      doc
        .fontSize(14)
        .fillColor('#667eea')
        .text(permit.applicantName, { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(12)
        .fillColor('#333')
        .text(`has been APPROVED for the following construction:`)
        .moveDown(1);

      // Details box
      const detailsY = doc.y;
      doc
        .rect(80, detailsY, doc.page.width - 160, 180)
        .fillAndStroke('#f3f4f6', '#667eea');

      doc
        .fillColor('#333')
        .text(`Building Type: ${permit.buildingType}`, 100, detailsY + 20)
        .text(`Area: ${permit.area}`, 100, detailsY + 45)
        .text(`Purpose: ${permit.purpose}`, 100, detailsY + 70)
        .text(`Ward: ${permit.ward}`, 100, detailsY + 95)
        .text(`Address: ${permit.address}`, 100, detailsY + 120)
        .text(`Approval Date: ${new Date(permit.approvalDate).toLocaleDateString('en-IN')}`, 100, detailsY + 145);

      doc.moveDown(12);

      // Footer
      doc
        .fontSize(10)
        .fillColor('#666')
        .text(`Transaction ID: ${permit.payment.transactionId}`, { align: 'center' })
        .moveDown(0.5)
        .text(`Amount Paid: ₹${permit.payment.amount}`, { align: 'center' })
        .moveDown(2);

      doc
        .fontSize(12)
        .fillColor('#333')
        .text('Authorized Officer', 100, doc.page.height - 150)
        .text('_____________________', 100, doc.page.height - 130);

      if (permit.assignedOfficer && permit.assignedOfficer.name) {
        doc
          .fontSize(10)
          .text(permit.assignedOfficer.name, 100, doc.page.height - 110);
      }

      doc
        .fontSize(12)
        .text('Panchayat Seal', doc.page.width - 200, doc.page.height - 150)
        .text('_____________________', doc.page.width - 200, doc.page.height - 130);

      // QR Code placeholder
      doc
        .fontSize(8)
        .fillColor('#999')
        .text(`Certificate ID: ${permit._id}`, { align: 'center' }, doc.page.height - 80)
        .text(`Generated: ${new Date().toLocaleString('en-IN')}`, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve(`/uploads/certificates/${filename}`);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};
```

---

## Continue in next message for complete routes and frontend code...

This document is getting large. Should I:
1. Continue with the complete routes file?
2. Create separate files for each component?
3. Provide a summary with key code snippets?

Let me know and I'll provide the remaining code!
