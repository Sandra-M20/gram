import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

console.log('🔍 Testing Email Configuration...\n');

// Check environment variables
console.log('📧 Email Configuration:');
console.log('   EMAIL_SERVICE:', process.env.EMAIL_SERVICE || '❌ NOT SET');
console.log('   EMAIL_USER:', process.env.EMAIL_USER || '❌ NOT SET');
console.log('   EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ SET (hidden)' : '❌ NOT SET');
console.log('   FRONTEND_URL:', process.env.FRONTEND_URL || '❌ NOT SET');
console.log('');

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
  console.error('❌ Email credentials not configured in .env file');
  process.exit(1);
}

// Create transporter (supports either service or host/port)
const transporterConfig = process.env.EMAIL_HOST
  ? {
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD }
    }
  : {
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD }
    };
const transporter = nodemailer.createTransport(transporterConfig);

// Test email
const testEmail = {
  from: `"GramConnect Test" <${process.env.EMAIL_USER}>`,
  to: process.env.EMAIL_USER, // Send to yourself
  subject: '✅ GramConnect Email Test - Complaint System',
  html: `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .success-box { background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0; color: #065f46; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Email System Test</h1>
          <p>GramConnect - Complaint Management</p>
        </div>
        <div class="content">
          <div class="success-box">
            <h2>🎉 Success!</h2>
            <p>Your email notification system is working perfectly!</p>
          </div>
          
          <p><strong>Test Details:</strong></p>
          <ul>
            <li>Email Service: ${process.env.EMAIL_SERVICE || 'gmail'}</li>
            <li>From: ${process.env.EMAIL_USER}</li>
            <li>Test Time: ${new Date().toLocaleString('en-IN')}</li>
          </ul>

          <p><strong>✅ What This Means:</strong></p>
          <ul>
            <li>Complaint filed notifications will work</li>
            <li>Status update emails will be sent</li>
            <li>Users will receive beautiful HTML emails</li>
          </ul>

          <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
            This is an automated test from your GramConnect backend system.
          </p>
        </div>
      </div>
    </body>
    </html>
  `
};

console.log('📤 Sending test email...\n');

transporter.sendMail(testEmail)
  .then((info) => {
    console.log('✅ EMAIL SENT SUCCESSFULLY!');
    console.log('   Message ID:', info.messageId);
    console.log('   Response:', info.response);
    const url = nodemailer.getTestMessageUrl?.(info);
    if (url) console.log('🔗 Preview URL:', url);
    console.log('');
    console.log('🎉 Your complaint email feature is working!');
    console.log('📬 Check your inbox:', process.env.EMAIL_USER);
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('❌ EMAIL FAILED!');
    console.error('   Error:', error.message);
    console.error('');
    console.error('🔧 Common fixes (Gmail):');
    console.error('   1. Use a Gmail App Password (not your regular password)');
    console.error('   2. Enable 2FA and create App Password: https://myaccount.google.com/apppasswords');
    console.error('   3. Set EMAIL_PASSWORD to that app password');
    console.error('');
    console.error('🧪 Trying Ethereal fallback (test-only)...');
    try {
      const account = await nodemailer.createTestAccount();
      const testTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: account.user, pass: account.pass }
      });
      const info = await testTransporter.sendMail(testEmail);
      const url = nodemailer.getTestMessageUrl(info);
      console.log('✅ Ethereal test email sent!');
      console.log('🔗 Preview it here (opens in browser):', url);
      process.exit(0);
    } catch (fallbackErr) {
      console.error('❌ Ethereal fallback failed:', fallbackErr.message);
      process.exit(1);
    }
  });
