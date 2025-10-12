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
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
} catch (error) {
  console.error('⚠️ Twilio setup error in permitNotificationService:', error.message);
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
