import nodemailer from 'nodemailer';
import twilio from 'twilio';
import User from '../models/User.js';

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
  console.error('⚠️ Twilio setup error in weatherNotificationService:', error.message);
}

/**
 * Send SMS notification via Twilio
 */
export const sendSMSNotification = async (phoneNumbers, alert) => {
  if (!twilioClient) {
    console.warn('Twilio not configured, skipping SMS');
    return { success: false, message: 'Twilio not configured' };
  }

  try {
    const message = `🚨 ${alert.severity.toUpperCase()} ALERT\n${alert.title}\n${alert.description}\nValid till: ${new Date(alert.validTill).toLocaleString()}\n- GramConnect`;

    const promises = phoneNumbers.map(phone =>
      twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone
      }).catch(err => console.error(`SMS failed for ${phone}:`, err.message))
    );

    await Promise.allSettled(promises);
    return { success: true, count: phoneNumbers.length };
  } catch (error) {
    console.error('SMS notification error:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Send Email notification
 */
export const sendEmailNotification = async (emails, alert) => {
  if (!process.env.EMAIL_USER) {
    console.warn('Email not configured, skipping email notification');
    return { success: false, message: 'Email not configured' };
  }

  try {
    const severityColors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#f97316',
      severe: '#ef4444'
    };

    const htmlTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .alert-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; background: ${severityColors[alert.severity]}; margin: 10px 0; }
          .alert-title { font-size: 24px; font-weight: bold; margin: 20px 0; color: #1f2937; }
          .alert-description { font-size: 16px; color: #4b5563; margin: 15px 0; }
          .info-box { background: white; padding: 20px; border-left: 4px solid ${severityColors[alert.severity]}; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚨 Weather Alert</h1>
            <p>GramConnect - Kerala Panchayat Portal</p>
          </div>
          <div class="content">
            <span class="alert-badge">${alert.severity.toUpperCase()} ALERT</span>
            <div class="alert-title">${alert.title}</div>
            <div class="alert-description">${alert.description}</div>
            
            <div class="info-box">
              <p><strong>📍 Location:</strong> ${alert.location}</p>
              ${alert.ward ? `<p><strong>🏘️ Ward:</strong> ${alert.ward}</p>` : ''}
              <p><strong>📅 Valid Till:</strong> ${new Date(alert.validTill).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}</p>
              <p><strong>🏛️ Category:</strong> ${alert.category}</p>
            </div>

            <div style="background: #fef3c7; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <strong>⚠️ Safety Advisory:</strong>
              <ul>
                <li>Stay informed and follow official updates</li>
                <li>Keep emergency numbers ready</li>
                <li>Avoid unnecessary travel during severe weather</li>
                <li>Stay indoors if conditions worsen</li>
              </ul>
            </div>

            <div class="footer">
              <p>This is an automated alert from GramConnect</p>
              <p>© ${new Date().getFullYear()} GramConnect - Kerala Panchayat Citizen Portal</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const promises = emails.map(email =>
      emailTransporter.sendMail({
        from: `"GramConnect Alerts" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `🚨 [${alert.severity.toUpperCase()}] Weather Alert: ${alert.title}`,
        html: htmlTemplate
      }).catch(err => console.error(`Email failed for ${email}:`, err.message))
    );

    await Promise.allSettled(promises);
    return { success: true, count: emails.length };
  } catch (error) {
    console.error('Email notification error:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Send Push notification via Socket.IO
 */
export const sendPushNotification = async (alert, io) => {
  try {
    if (!io) {
      console.warn('Socket.IO not available');
      return { success: false, message: 'Socket.IO not available' };
    }

    const notification = {
      type: 'weather_alert',
      severity: alert.severity,
      title: alert.title,
      description: alert.description,
      category: alert.category,
      location: alert.location,
      ward: alert.ward,
      validTill: alert.validTill,
      timestamp: new Date()
    };

    // Broadcast to all connected clients
    io.emit('weather_alert', notification);

    return { success: true, message: 'Push notification sent' };
  } catch (error) {
    console.error('Push notification error:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Broadcast alert to all affected users
 */
export const broadcastWeatherAlert = async (alert, io) => {
  try {
    // Get all users (or filter by ward if needed)
    const query = { role: 'citizen' };
    const users = await User.find(query).select('phone email');

    const phoneNumbers = users.map(u => u.phone).filter(Boolean);
    const emails = users.map(u => u.email).filter(Boolean);

    // Send notifications in parallel
    const [smsResult, emailResult, pushResult] = await Promise.all([
      sendSMSNotification(phoneNumbers, alert),
      sendEmailNotification(emails, alert),
      sendPushNotification(alert, io)
    ]);

    return {
      sms: smsResult,
      email: emailResult,
      push: pushResult,
      affectedUsers: users.length
    };
  } catch (error) {
    console.error('Broadcast error:', error);
    throw new Error('Failed to broadcast alert');
  }
};
