import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

// Ensure env is loaded before reading process.env
dotenv.config();

/**
 * Email service using Nodemailer
 * Configure your email provider credentials in .env
 */

const createTransporter = () => {
  const transporterConfig = process.env.EMAIL_HOST
    ? {
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        }
      }
    : {
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        }
      };
  return nodemailer.createTransport(transporterConfig);
};

/**
 * Send email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML content
 * @param {string} options.text - Plain text content
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log('Email not configured, skipping sendEmail...');
      return { success: false, error: 'Email not configured' };
    }

    const transporter = createTransporter();
    
    const mailOptions = {
      from: `GramConnect <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send complaint status update email
 */
export const sendComplaintStatusEmail = async (user, complaint, newStatus) => {
  const subject = `Complaint Status Updated - ${complaint.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
      <h2 style="color: #0b5ed7;">GramConnect - Complaint Update</h2>
      <p>Dear ${user.name},</p>
      <p>Your complaint has been updated:</p>
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Complaint:</strong> ${complaint.title}</p>
        <p><strong>Category:</strong> ${complaint.category}</p>
        <p><strong>New Status:</strong> <span style="color: #0b5ed7; font-weight: bold;">${newStatus}</span></p>
      </div>
      <p>Thank you for using GramConnect.</p>
      <hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">
      <p style="color: #6c757d; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;
  
  return await sendEmail({ to: user.email || user.phone + '@example.com', subject, html });
};

/**
 * Send building permit status email
 */
export const sendPermitStatusEmail = async (user, permit, newStatus) => {
  const subject = `Building Permit ${newStatus} - GramConnect`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
      <h2 style="color: #0b5ed7;">GramConnect - Permit Update</h2>
      <p>Dear ${user.name},</p>
      <p>Your building permit application has been <strong>${newStatus}</strong>:</p>
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Address:</strong> ${permit.address}</p>
        <p><strong>Ward:</strong> ${permit.ward}</p>
        <p><strong>Status:</strong> <span style="color: #0b5ed7; font-weight: bold;">${newStatus}</span></p>
        ${permit.notes ? `<p><strong>Notes:</strong> ${permit.notes}</p>` : ''}
      </div>
      <p>Thank you for using GramConnect.</p>
      <hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">
      <p style="color: #6c757d; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;
  
  return await sendEmail({ to: user.email || user.phone + '@example.com', subject, html });
};

/**
 * Send job application confirmation
 */
export const sendJobApplicationEmail = async (user, job) => {
  const subject = `Application Received - ${job.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
      <h2 style="color: #0b5ed7;">GramConnect - Application Received</h2>
      <p>Dear ${user.name},</p>
      <p>Your job application has been successfully submitted:</p>
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Position:</strong> ${job.title}</p>
        <p><strong>Company:</strong> ${job.company}</p>
        <p><strong>Category:</strong> ${job.category}</p>
      </div>
      <p>We will review your application and get back to you soon.</p>
      <p>Thank you for using GramConnect.</p>
      <hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">
      <p style="color: #6c757d; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;
  
  return await sendEmail({ to: user.email || user.phone + '@example.com', subject, html });
};

/**
 * Send welcome email
 */
export const sendWelcomeEmail = async (user) => {
  const subject = 'Welcome to GramConnect!';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
      <h2 style="color: #0b5ed7;">Welcome to GramConnect!</h2>
      <p>Dear ${user.name},</p>
      <p>Thank you for registering with GramConnect - Kerala Panchayat Citizen Portal.</p>
      <p>Your account has been successfully created with the role: <strong>${user.role}</strong></p>
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #0b5ed7;">What you can do:</h3>
        <ul>
          <li>Browse and apply for local jobs</li>
          <li>File complaints and track status</li>
          <li>Apply for building permits</li>
          <li>Schedule waste pickups</li>
          <li>Check weather alerts</li>
        </ul>
      </div>
      <p>Get started by logging in to your account!</p>
      <p>Thank you for choosing GramConnect.</p>
      <hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">
      <p style="color: #6c757d; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;
  
  return await sendEmail({ to: user.email || user.phone + '@example.com', subject, html });
};
