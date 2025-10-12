import Notification from '../models/Notification.js';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import dotenv from 'dotenv';

// Ensure environment variables are loaded before using process.env
dotenv.config();

let twilioClient = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  console.error('⚠️ Twilio setup error in notificationService:', error.message);
}

const emailTransporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

export const createNotification = async (userId, title, message, type = 'info', options = {}) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      ...options
    });

    // Emit real-time notification via Socket.IO (handled in server.js)
    global.io?.to(userId.toString()).emit('notification', notification);

    return notification;
  } catch (error) {
    console.error('Create notification error:', error);
    return null;
  }
};

export const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.EMAIL_USER) {
      console.log('Email not configured, skipping...');
      return { success: false, message: 'Email not configured' };
    }

    await emailTransporter.sendMail({
      from: `GramConnect <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    return { success: true, message: 'Email sent' };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, message: 'Email failed' };
  }
};

export const sendSMS = async (to, message) => {
  try {
    if (!twilioClient) {
      console.log('SMS not configured, skipping...');
      return { success: false, message: 'SMS not configured' };
    }

    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });

    return { success: true, message: 'SMS sent' };
  } catch (error) {
    console.error('SMS send error:', error);
    return { success: false, message: 'SMS failed' };
  }
};

export const notifyComplaintUpdate = async (complaint, user) => {
  const title = 'Complaint Status Updated';
  const message = `Your complaint #${complaint._id.toString().slice(-6)} status is now: ${complaint.status}`;
  
  await createNotification(user._id, title, message, 'complaint', {
    relatedTo: { model: 'Complaint', id: complaint._id },
    actionUrl: `/complaints/${complaint._id}`
  });

  if (user.email) {
    await sendEmail(user.email, title, `
      <h2>${title}</h2>
      <p>${message}</p>
      <p>Type: ${complaint.type}</p>
      <p>Description: ${complaint.description}</p>
    `);
  }

  if (user.phone) {
    await sendSMS(user.phone, `GramConnect: ${message}`);
  }
};

export const notifyJobApplication = async (job, applicant, employer) => {
  const title = 'New Job Application';
  const message = `${applicant.name} applied for ${job.title}`;
  
  await createNotification(employer._id, title, message, 'job', {
    relatedTo: { model: 'Job', id: job._id },
    actionUrl: `/employer/applications/${job._id}`
  });

  if (employer.email) {
    await sendEmail(employer.email, title, `
      <h2>${title}</h2>
      <p>${message}</p>
      <p>Applicant: ${applicant.name}</p>
      <p>Email: ${applicant.email}</p>
    `);
  }
};

export const notifyCertificateApproval = async (certificate, user) => {
  const title = 'Certificate Approved';
  const message = `Your ${certificate.certificateType} certificate has been approved!`;
  
  await createNotification(user._id, title, message, 'success', {
    relatedTo: { model: 'Certificate', id: certificate._id },
    actionUrl: `/certificates/${certificate._id}`,
    priority: 'high'
  });

  if (user.email) {
    await sendEmail(user.email, title, `
      <h2>${title}</h2>
      <p>${message}</p>
      <p>Certificate Number: ${certificate.certificateNumber}</p>
      <p>Issued Date: ${certificate.issuedDate}</p>
    `);
  }

  if (user.phone) {
    await sendSMS(user.phone, `GramConnect: ${message} Certificate #${certificate.certificateNumber}`);
  }
};

export const notifyPaymentSuccess = async (payment, user) => {
  const title = 'Payment Successful';
  const message = `Payment of ₹${payment.amount} completed successfully`;
  
  await createNotification(user._id, title, message, 'payment', {
    relatedTo: { model: 'Payment', id: payment._id },
    actionUrl: `/payments/${payment._id}`
  });

  if (user.email) {
    await sendEmail(user.email, title, `
      <h2>${title}</h2>
      <p>${message}</p>
      <p>Transaction ID: ${payment.transactionId}</p>
      <p>Receipt Number: ${payment.receiptNumber}</p>
      <p>Amount: ₹${payment.amount}</p>
    `);
  }
};

export const broadcastAlert = async (title, message, userIds = [], priority = 'high') => {
  try {
    const notifications = userIds.map(userId => ({
      user: userId,
      title,
      message,
      type: 'alert',
      priority
    }));

    await Notification.insertMany(notifications);

    // Emit to all users
    userIds.forEach(userId => {
      global.io?.to(userId.toString()).emit('alert', { title, message, priority });
    });

    return { success: true, count: userIds.length };
  } catch (error) {
    console.error('Broadcast alert error:', error);
    return { success: false, message: 'Broadcast failed' };
  }
};
