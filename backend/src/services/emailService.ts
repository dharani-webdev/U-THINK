import nodemailer from 'nodemailer';

/**
 * Check whether email credentials are configured in .env
 */
export function isEmailConfigured(): boolean {
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || '').trim().replace(/\s+/g, '');
  return Boolean(user && pass && user !== 'your_email@gmail.com' && pass !== 'your_app_password');
}

/**
 * Create nodemailer transporter based on environment config
 */
function createTransporter() {
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || '').trim().replace(/\s+/g, '');
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  // If service is gmail or host is gmail, use optimized settings
  if (process.env.EMAIL_SERVICE?.toLowerCase() === 'gmail' || host.includes('gmail')) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      pool: true,
      maxConnections: 3,
    });
  }

  // Standard SMTP
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

/**
 * Send Password Reset OTP Email
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  recipientName: string,
  otp: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!isEmailConfigured()) {
      console.warn(
        `[EMAIL SERVICE WARNING] Email credentials not configured in backend/.env (EMAIL_USER / EMAIL_PASS). Simulated delivery to ${toEmail} with OTP: ${otp}`
      );
      return { success: false, error: 'Email service not configured in .env' };
    }

    const transporter = createTransporter();
    const fromAddress =
      process.env.EMAIL_FROM ||
      `"U THINK Student Portal" <${process.env.EMAIL_USER || process.env.SMTP_USER}>`;

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>U THINK Password Reset Code</title>
      <style>
        body { margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; }
        .container { max-width: 520px; margin: 30px auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #1d4ed8 0%, #3b82f6 50%, #4f46e5 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
        .logo { font-size: 24px; font-weight: 900; letter-spacing: -0.5px; margin: 0; }
        .tagline { font-size: 12px; color: #bfdbfe; margin-top: 4px; font-weight: 500; }
        .body { padding: 32px 28px; }
        .greeting { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
        .message { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
        .otp-box { background: #f0fdf4; border: 2px dashed #22c55e; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-size: 34px; font-weight: 900; letter-spacing: 8px; color: #15803d; font-family: 'Courier New', Courier, monospace; margin: 0; }
        .otp-note { font-size: 12px; color: #166534; font-weight: 600; margin-top: 6px; }
        .security-notice { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 16px; border-radius: 0 12px 12px 0; font-size: 12px; color: #1e40af; line-height: 1.5; margin-bottom: 20px; }
        .footer { background: #f8fafc; border-top: 1px solid #f1f5f9; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="logo">U THINK</h1>
          <div class="tagline">AI-Based Personalized Career Guidance</div>
        </div>
        <div class="body">
          <div class="greeting">Hello ${recipientName || 'Student'},</div>
          <div class="message">
            We received a request to reset your password for your <strong>U THINK</strong> student account. Use the verification code below to complete the reset:
          </div>
          
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
            <div class="otp-note">⏱️ Valid for 10 minutes</div>
          </div>

          <div class="security-notice">
            <strong>Security Tip:</strong> Never share this code with anyone. U THINK representatives will never ask for your verification code. If you did not request this, please disregard this email.
          </div>
        </div>
        <div class="footer">
          © ${new Date().getFullYear()} U THINK India. All rights reserved.<br>
          Automated student authentication message.
        </div>
      </div>
    </body>
    </html>
    `;

    const textContent = `U THINK Password Reset Code\n\nHello ${recipientName || 'Student'},\n\nYour 6-digit verification code is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you did not request this password reset, please ignore this email.\n\n© ${new Date().getFullYear()} U THINK`;

    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `[U THINK] ${otp} is your password reset code`,
      text: textContent,
      html: htmlContent,
    });

    console.log(`[EMAIL SENT] Password reset OTP delivered to ${toEmail} | Message ID: ${info.messageId}`);
    return { success: true };
  } catch (err: any) {
    console.error(`[EMAIL SEND ERROR] Failed sending to ${toEmail}:`, err.message || err);
    return { success: false, error: err.message };
  }
}
