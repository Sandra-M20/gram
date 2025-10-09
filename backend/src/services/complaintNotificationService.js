import nodemailer from 'nodemailer';
import twilio from 'twilio';

// Email transporter
let emailTransporter = null;
try {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    emailTransporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
    console.log('✅ Email transporter initialized');
  } else {
    console.log('⚠️ Email not configured - notifications will be logged only');
  }
} catch (error) {
  console.error('⚠️ Email setup error:', error.message);
}

// Twilio client
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

/**
 * Send complaint filed notification
 */
export const sendComplaintFiledNotification = async (complaint) => {
  const results = {
    email: { success: false },
    sms: { success: false },
    push: { success: false }
  };

  // Send email (if user provided email)
  if (emailTransporter && complaint.email) {
    try {
      await sendComplaintEmail(complaint, 'filed');
      results.email.success = true;
      console.log(`✅ Email sent to ${complaint.email}`);
    } catch (error) {
      console.error('❌ Email notification error:', error.message);
      results.email.error = error.message;
      // Log email content for demo purposes
      console.log('📧 Email would have been sent to:', complaint.email);
      console.log('📧 Subject: Complaint Filed -', complaint.complaintId);
    }
  } else {
    console.log('📧 Email notification (demo mode):', complaint.email || 'No email provided');
    console.log('   Subject: Complaint Filed -', complaint.complaintId);
    console.log('   Status:', complaint.status);
  }

  // Send SMS (Fast2SMS or Twilio)
  if (process.env.FAST2SMS_API_KEY || twilioClient) {
    try {
      await sendComplaintSMS(complaint, 'filed');
      results.sms.success = true;
    } catch (error) {
      console.error('SMS notification error:', error);
      results.sms.error = error.message;
    }
  }

  // Send push notification
  try {
    sendPushNotification(complaint, 'filed');
    results.push.success = true;
  } catch (error) {
    console.error('Push notification error:', error);
    results.push.error = error.message;
  }

  return results;
};

/**
 * Send status update notification
 */
export const sendStatusUpdateNotification = async (complaint, oldStatus) => {
  const results = {
    email: { success: false },
    sms: { success: false },
    push: { success: false }
  };

  // Send email for all status changes (if user provided email)
  if (emailTransporter && complaint.email) {
    try {
      await sendComplaintEmail(complaint, 'status_update');
      results.email.success = true;
      console.log(`✅ Status update email sent to ${complaint.email}`);
    } catch (error) {
      console.error('❌ Email notification error:', error.message);
      console.log('📧 Status update email (demo mode):', complaint.email);
      console.log('   New Status:', complaint.status);
    }
  } else {
    console.log('📧 Status update notification (demo mode):', complaint.email || 'No email');
    console.log('   Complaint:', complaint.complaintId, '- Status:', complaint.status);
  }

  // Send SMS only for important status changes
  if ((process.env.FAST2SMS_API_KEY || twilioClient) && ['Resolved', 'Rejected'].includes(complaint.status)) {
    try {
      await sendComplaintSMS(complaint, 'status_update');
      results.sms.success = true;
    } catch (error) {
      console.error('SMS notification error:', error);
    }
  }

  // Send push notification
  try {
    sendPushNotification(complaint, 'status_update');
    results.push.success = true;
  } catch (error) {
    console.error('Push notification error:', error);
  }

  return results;
};

/**
 * Send email notification
 */
const sendComplaintEmail = async (complaint, type) => {
  const templates = {
    filed: {
      subject: `✅ Complaint Filed Successfully - ${complaint.complaintId}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .complaint-id { font-size: 24px; font-weight: bold; color: #667eea; margin: 20px 0; }
            .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Complaint Filed Successfully</h1>
              <p>GramConnect - Kerala Panchayat Portal</p>
            </div>
            <div class="content">
              <p>Dear ${complaint.name},</p>
              
              <p>Your complaint has been successfully registered with our system.</p>
              
              <div class="complaint-id">Complaint ID: ${complaint.complaintId}</div>
              
              <div class="info-box">
                <p><strong>📋 Category:</strong> ${complaint.category}</p>
                <p><strong>📍 Ward:</strong> ${complaint.ward}</p>
                <p><strong>📝 Description:</strong> ${complaint.description}</p>
                <p><strong>📅 Filed On:</strong> ${new Date(complaint.createdAt).toLocaleString('en-IN')}</p>
                <p><strong>⏱️ Status:</strong> <span style="color: #f59e0b; font-weight: bold;">${complaint.status}</span></p>
              </div>

              <p><strong>What happens next?</strong></p>
              <ul>
                <li>Your complaint will be reviewed by our team</li>
                <li>An officer will be assigned to resolve your issue</li>
                <li>You'll receive updates via SMS and email</li>
                <li>Track your complaint status anytime using your Complaint ID</li>
              </ul>

              <div style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/complaints/track?id=${complaint.complaintId}" class="button">
                  Track Complaint
                </a>
              </div>

              <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
                <strong>Need help?</strong> Reply to this email or call our helpline.
              </p>

              <div class="footer">
                <p>This is an automated message from GramConnect</p>
                <p>© ${new Date().getFullYear()} GramConnect - Kerala Panchayat Citizen Portal</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    },
    status_update: {
      subject: `🔔 Complaint Status Updated - ${complaint.complaintId}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; margin: 10px 0; }
            .status-pending { background: #f59e0b; }
            .status-progress { background: #3b82f6; }
            .status-resolved { background: #10b981; }
            .status-rejected { background: #ef4444; }
            .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔔 Complaint Status Updated</h1>
              <p>GramConnect - Kerala Panchayat Portal</p>
            </div>
            <div class="content">
              <p>Dear ${complaint.name},</p>
              
              <p>Your complaint <strong>${complaint.complaintId}</strong> status has been updated.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <span class="status-badge status-${complaint.status.toLowerCase().replace(' ', '-')}">
                  ${complaint.status.toUpperCase()}
                </span>
              </div>
              
              <div class="info-box">
                <p><strong>📋 Complaint ID:</strong> ${complaint.complaintId}</p>
                <p><strong>📝 Category:</strong> ${complaint.category}</p>
                <p><strong>⏱️ New Status:</strong> ${complaint.status}</p>
                ${complaint.assignedTo ? `<p><strong>👤 Assigned To:</strong> ${complaint.assignedTo.name || 'Officer'}</p>` : ''}
                ${complaint.notes && complaint.notes.length > 0 ? `<p><strong>💬 Latest Note:</strong> ${complaint.notes[complaint.notes.length - 1].message}</p>` : ''}
              </div>

              ${complaint.status === 'Resolved' ? `
                <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; color: #065f46;"><strong>✅ Your complaint has been resolved!</strong></p>
                  <p style="margin: 10px 0 0 0; color: #065f46;">We hope the issue has been addressed to your satisfaction. Please share your feedback.</p>
                </div>
              ` : ''}

              ${complaint.status === 'Rejected' ? `
                <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; color: #991b1b;"><strong>❌ Your complaint has been reviewed</strong></p>
                  <p style="margin: 10px 0 0 0; color: #991b1b;">Please contact our office for more information.</p>
                </div>
              ` : ''}

              <div style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/complaints/track?id=${complaint.complaintId}" class="button">
                  View Details
                </a>
              </div>

              <div class="footer">
                <p>This is an automated message from GramConnect</p>
                <p>© ${new Date().getFullYear()} GramConnect - Kerala Panchayat Citizen Portal</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    }
  };

  const template = templates[type];
  
  await emailTransporter.sendMail({
    from: `"GramConnect Complaints" <${process.env.EMAIL_USER}>`,
    to: complaint.email, // Send to user's email
    subject: template.subject,
    html: template.html
  });
};

/**
 * Send SMS notification
 */
const sendComplaintSMS = async (complaint, type) => {
  const messages = {
    filed: `Hello ${complaint.name}, your complaint ${complaint.complaintId} has been filed successfully. Status: ${complaint.status}. Track at: ${process.env.FRONTEND_URL}/complaints/track - GramConnect`,
    status_update: `Hello ${complaint.name}, your complaint ${complaint.complaintId} is now marked as ${complaint.status}. ${complaint.status === 'Resolved' ? 'Thank you for your patience.' : 'We are working on it.'} - GramConnect`
  };

  // Try Fast2SMS first (for Indian numbers)
  if (process.env.FAST2SMS_API_KEY && complaint.phone.startsWith('+91')) {
    await sendFast2SMS(complaint.phone, messages[type]);
  }
  // Fallback to Twilio
  else if (twilioClient) {
    await twilioClient.messages.create({
      body: messages[type],
      from: process.env.TWILIO_PHONE_NUMBER,
      to: complaint.phone
    });
  }
};

/**
 * Send SMS via Fast2SMS (India - 50 FREE SMS/day)
 */
const sendFast2SMS = async (phone, message) => {
  const phoneNumber = phone.replace('+91', ''); // Remove +91 prefix
  
  const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      'authorization': process.env.FAST2SMS_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      route: 'q',
      message: message,
      language: 'english',
      flash: 0,
      numbers: phoneNumber
    })
  });

  const data = await response.json();
  if (!data.return) {
    throw new Error('Fast2SMS failed: ' + (data.message || 'Unknown error'));
  }
  
  console.log(`✅ SMS sent to ${phone} via Fast2SMS`);
  return data;
};

/**
 * Send push notification via Socket.IO
 */
const sendPushNotification = (complaint, type) => {
  const io = global.io;
  if (!io) return;

  const notifications = {
    filed: {
      title: 'Complaint Filed',
      message: `New complaint ${complaint.complaintId} filed in Ward ${complaint.ward}`,
      type: 'complaint_filed',
      data: complaint
    },
    status_update: {
      title: 'Complaint Updated',
      message: `Complaint ${complaint.complaintId} status: ${complaint.status}`,
      type: 'complaint_updated',
      data: complaint
    }
  };

  // Notify officers and admins
  io.emit('complaint_notification', notifications[type]);

  // Notify specific citizen (if they're connected)
  if (complaint.citizen) {
    io.to(complaint.citizen.toString()).emit('complaint_notification', notifications[type]);
  }
};

/**
 * Send officer assignment notification
 */
export const sendOfficerAssignmentNotification = async (complaint, officer) => {
  const io = global.io;
  if (io && officer) {
    io.to(officer._id.toString()).emit('complaint_assigned', {
      title: 'New Complaint Assigned',
      message: `Complaint ${complaint.complaintId} has been assigned to you`,
      complaint: complaint
    });
  }
};
