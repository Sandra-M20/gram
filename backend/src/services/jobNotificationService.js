import nodemailer from 'nodemailer';
import twilio from 'twilio';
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
  console.error('⚠️ Twilio setup error in jobNotificationService:', error.message);
}

/**
 * Send application submitted notification
 */
export const sendApplicationSubmittedNotification = async (application, job) => {
  const results = { email: { success: false }, sms: { success: false } };

  // Email to applicant
  if (process.env.EMAIL_USER && application.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Jobs" <${process.env.EMAIL_USER}>`,
        to: application.email,
        subject: `✅ Application Submitted - ${job.title}`,
        html: getApplicationSubmittedTemplate(application, job)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  // SMS to applicant
  if (twilioClient && application.phone) {
    try {
      await twilioClient.messages.create({
        body: `Your application for ${job.title} at ${job.company} has been submitted. Application ID: ${application.applicationId} - GramConnect`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: application.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  // Notify employer
  await notifyEmployerNewApplication(job, application);

  return results;
};

const notifyEmployerNewApplication = async (job, application) => {
  if (process.env.EMAIL_USER && job.contactEmail) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Jobs" <${process.env.EMAIL_USER}>`,
        to: job.contactEmail,
        subject: `🔔 New Application - ${job.title}`,
        html: `
          <h2>New Job Application Received</h2>
          <p><strong>Job:</strong> ${job.title}</p>
          <p><strong>Applicant:</strong> ${application.name}</p>
          <p><strong>Application ID:</strong> ${application.applicationId}</p>
          <p><strong>Match Score:</strong> ${application.aiMatchScore}%</p>
          <p><a href="${process.env.FRONTEND_URL}/employer/applications/${application._id}">View Application</a></p>
        `
      });
    } catch (error) {
      console.error('Employer notification error:', error);
    }
  }

  const io = global.io;
  if (io && job.employer) {
    io.to(job.employer.toString()).emit('new_application', {
      title: 'New Application',
      message: `New application for ${job.title}`,
      application
    });
  }
};

export const sendStatusUpdateNotification = async (application, job, oldStatus) => {
  const results = { email: { success: false }, sms: { success: false } };

  if (process.env.EMAIL_USER && application.email) {
    try {
      await emailTransporter.sendMail({
        from: `"GramConnect Jobs" <${process.env.EMAIL_USER}>`,
        to: application.email,
        subject: `🔔 Application Status Updated - ${job.title}`,
        html: getStatusUpdateTemplate(application, job, oldStatus)
      });
      results.email.success = true;
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  if (twilioClient && application.phone && ['Selected', 'Rejected', 'Interview Scheduled'].includes(application.status)) {
    try {
      let message = `Your application for ${job.title} status: ${application.status}.`;
      if (application.status === 'Interview Scheduled' && application.interviewDate) {
        message += ` Interview on ${new Date(application.interviewDate).toLocaleDateString('en-IN')}.`;
      }
      message += ` - GramConnect`;

      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: application.phone
      });
      results.sms.success = true;
    } catch (error) {
      console.error('SMS error:', error);
    }
  }

  return results;
};

const getApplicationSubmittedTemplate = (application, job) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .info-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Application Submitted</h1>
      <p>GramConnect Job Portal</p>
    </div>
    <div class="content">
      <p>Dear ${application.name},</p>
      <p>Your job application has been successfully submitted!</p>
      <div class="info-box">
        <p><strong>Application ID:</strong> ${application.applicationId}</p>
        <p><strong>Job Title:</strong> ${job.title}</p>
        <p><strong>Company:</strong> ${job.company}</p>
        <p><strong>Status:</strong> ${application.status}</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

const getStatusUpdateTemplate = (application, job, oldStatus) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; }
    .status-selected { background: #10b981; }
    .status-rejected { background: #ef4444; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔔 Application Status Updated</h1>
      <p>GramConnect Job Portal</p>
    </div>
    <div class="content">
      <p>Dear ${application.name},</p>
      <p>Your application status has been updated.</p>
      <div style="text-align: center; margin: 30px 0;">
        <span class="status-badge status-${application.status.toLowerCase().replace(' ', '-')}">${application.status.toUpperCase()}</span>
      </div>
      <p><strong>Job:</strong> ${job.title}</p>
      <p><strong>Company:</strong> ${job.company}</p>
      <p><strong>New Status:</strong> ${application.status}</p>
    </div>
  </div>
</body>
</html>
`;
