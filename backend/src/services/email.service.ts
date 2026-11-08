import { Resend } from 'resend';
import { config } from '../config/env';

const resend = config.RESEND_API_KEY ? new Resend(config.RESEND_API_KEY) : null;

export class EmailService {
  /**
   * Send Password Reset Email via Resend
   */
  static async sendPasswordResetEmail(to: string, resetToken: string, resetUrl: string) {
    const from = config.EMAIL_FROM;
    const subject = 'Reset Your AgroAI Password';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f9f6; margin: 0; padding: 0; }
            .container { max-width: 580px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border: 1px solid #e2ece3; }
            .header { background: #166534; padding: 28px 24px; text-align: center; color: #ffffff; }
            .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
            .content { padding: 32px 28px; color: #1f2937; line-height: 1.6; }
            .btn { display: inline-block; background: #16a34a; color: #ffffff !important; padding: 13px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; margin: 20px 0; font-size: 15px; }
            .token-box { background: #f0fdf4; border: 1px dashed #86efac; padding: 14px; border-radius: 8px; font-family: monospace; font-size: 14px; color: #166534; word-break: break-all; margin: 15px 0; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>AgroAI Platform</h1>
              <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Precision Farming & Crop Intelligence</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0; font-size: 18px; color: #111827;">Password Reset Request</h2>
              <p>Hello,</p>
              <p>We received a request to reset the password for your AgroAI farmer / administrator account (<strong>${to}</strong>).</p>
              <p>Click the secure link below to reset your password:</p>
              <div style="text-align: center;">
                <a href="${resetUrl}" class="btn" target="_blank">Reset Password</a>
              </div>
              <p style="font-size: 13px; color: #4b5563;">Or use your one-time password reset token:</p>
              <div class="token-box">${resetToken}</div>
              <p style="font-size: 12px; color: #9ca3af;">This token will expire in 1 hour. If you did not request this, please safely ignore this message.</p>
            </div>
            <div class="footer">
              &copy; ${new Date().getFullYear()} AgroAI Inc. • Powered by Resend Email Gateway
            </div>
          </div>
        </body>
      </html>
    `;

    if (resend) {
      try {
        const { data, error } = await resend.emails.send({
          from,
          to,
          subject,
          html,
        });

        if (error) {
          console.error('[EmailService] Resend API error:', error);
          return { success: false, error: error.message };
        }
        console.log('[EmailService] Password reset email sent via Resend:', data?.id);
        return { success: true, messageId: data?.id };
      } catch (err: any) {
        console.error('[EmailService] Failed to dispatch via Resend:', err);
        return { success: false, error: err.message };
      }
    } else {
      console.log(`[EmailService - Dev Mode] Resend API key not configured. Password reset link for ${to}: ${resetUrl}`);
      return { success: true, simulated: true };
    }
  }

  /**
   * Send Welcome Email via Resend
   */
  static async sendWelcomeEmail(to: string, fullName: string) {
    const from = config.EMAIL_FROM;
    const subject = 'Welcome to AgroAI — Smart Farming & Market Intelligence';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f6f9f6; margin: 0; padding: 0; }
            .container { max-width: 580px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border: 1px solid #e2ece3; }
            .header { background: #166534; padding: 28px 24px; text-align: center; color: #ffffff; }
            .content { padding: 32px 28px; color: #1f2937; line-height: 1.6; }
            .btn { display: inline-block; background: #16a34a; color: #ffffff !important; padding: 12px 26px; text-decoration: none; border-radius: 8px; font-weight: 700; margin: 15px 0; font-size: 14px; }
            .feature-list { background: #f0fdf4; border-radius: 8px; padding: 16px 20px; margin: 18px 0; }
            .feature-list li { margin-bottom: 8px; font-size: 14px; color: #166534; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 24px;">Welcome to AgroAI, ${fullName}!</h1>
              <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Your Agricultural Command Center</p>
            </div>
            <div class="content">
              <p>Vanakkam / Greetings,</p>
              <p>Your farmer account has been registered with AgroAI. You now have access to real-time farm intelligence:</p>
              <div class="feature-list">
                <ul style="margin: 0; padding-left: 20px;">
                  <li><strong>Live Meteorological Agromet</strong> (Real-time WeatherAPI integration)</li>
                  <li><strong>AI Plant Disease Detection</strong> with ICAR/TNAU certified remedies</li>
                  <li><strong>Daily Mandi Prices & Trends</strong> across Tamil Nadu APMC markets</li>
                  <li><strong>Government Schemes & Subsidy Matching</strong> (PM-KISAN, Kuruvai Packages)</li>
                </ul>
              </div>
              <div style="text-align: center;">
                <a href="http://localhost:3000/dashboard" class="btn" target="_blank">Access Your Farm Dashboard</a>
              </div>
            </div>
            <div class="footer">
              &copy; ${new Date().getFullYear()} AgroAI Inc. • Powered by Resend Email Gateway
            </div>
          </div>
        </body>
      </html>
    `;

    if (resend) {
      try {
        const { data, error } = await resend.emails.send({
          from,
          to,
          subject,
          html,
        });
        if (error) {
          console.error('[EmailService] Resend API error:', error);
          return { success: false, error: error.message };
        }
        return { success: true, messageId: data?.id };
      } catch (err: any) {
        console.error('[EmailService] Failed to send welcome email via Resend:', err);
        return { success: false, error: err.message };
      }
    } else {
      console.log(`[EmailService - Dev Mode] Resend API key not configured. Welcome email simulated for ${to}`);
      return { success: true, simulated: true };
    }
  }
}

