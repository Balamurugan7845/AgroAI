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
                <a href="${config.FRONTEND_URL}/dashboard" class="btn" target="_blank">Access Your Farm Dashboard</a>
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

  /**
   * Helper to securely dispatch via Resend with sandbox fallback to verified account
   */
  private static async dispatchWithFallback(options: {
    to: string;
    subject: string;
    html: string;
  }) {
    const from = config.EMAIL_FROM;
    if (!resend) {
      console.log(`[EmailService - Dev Mode] Simulated email to ${options.to}: "${options.subject}"`);
      return { success: true, simulated: true };
    }

    try {
      const res = await resend.emails.send({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });

      if (res.error) {
        if (res.error.message.includes('only send testing emails to your own email address')) {
          const fallbackEmail = config.FALLBACK_SANDBOX_EMAIL || config.VERIFIED_ADMIN_EMAIL;
          const fallbackRes = await resend.emails.send({
            from,
            to: fallbackEmail,
            subject: `[For: ${options.to}] ${options.subject}`,
            html: options.html,
          });
          return { success: !fallbackRes.error, messageId: fallbackRes.data?.id };
        }
        return { success: false, error: res.error.message };
      }
      return { success: true, messageId: res.data?.id };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Send 6-Digit Email OTP for Multi-Factor Authentication
   */
  static async sendEmailOtp(to: string, fullName: string, otp: string) {
    const subject = `🔐 [AgroAI] ${otp} is your verification code`;
    const html = `
      <div style="font-family: sans-serif; max-width: 540px; margin: 20px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <div style="background: #168653; color: white; padding: 12px 18px; border-radius: 8px; font-weight: bold; font-size: 18px; margin-bottom: 20px;">
          AgroAI Account Verification
        </div>
        <p>Vanakkam <b>${fullName || 'Farmer'}</b>,</p>
        <p>Use the following 6-digit one-time code to complete your sign-in verification:</p>
        <div style="background: #f0fdf4; border: 2px dashed #168653; border-radius: 8px; font-size: 32px; font-weight: 800; text-align: center; letter-spacing: 6px; padding: 16px; margin: 20px 0; color: #166534;">
          ${otp}
        </div>
        <p style="font-size: 13px; color: #64748b;">This code will expire in <b>10 minutes</b>. Never share this code with anyone.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">AgroAI Security Team • If you did not request this, please secure your account immediately.</p>
      </div>
    `;
    return this.dispatchWithFallback({ to, subject, html });
  }

  /**
   * Send MFA Status Notification (Enabled / Disabled)
   */
  static async sendMfaStatusNotification(to: string, fullName: string, enabled: boolean) {
    const subject = enabled
      ? '🛡️ Two-Factor Authentication (2FA) Activated on AgroAI'
      : '⚠️ Two-Factor Authentication (2FA) Disabled on AgroAI';
    const html = `
      <div style="font-family: sans-serif; max-width: 540px; margin: 20px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <div style="background: ${enabled ? '#168653' : '#dc2626'}; color: white; padding: 12px 18px; border-radius: 8px; font-weight: bold; font-size: 18px; margin-bottom: 20px;">
          ${enabled ? 'Two-Factor Authentication Enabled' : 'Two-Factor Authentication Disabled'}
        </div>
        <p>Hello <b>${fullName || 'Farmer'}</b>,</p>
        <p>${
          enabled
            ? 'Two-Factor Authentication (Authenticator App TOTP) has been successfully activated on your AgroAI account. You will now be required to enter a 6-digit code when logging in.'
            : 'Two-Factor Authentication has been disabled on your AgroAI account. If you did not make this change, please sign in and secure your password immediately.'
        }</p>
        <p style="font-size: 12px; color: #64748b;">Timestamp: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">AgroAI Platform Security Gateway</p>
      </div>
    `;
    return this.dispatchWithFallback({ to, subject, html });
  }

  /**
   * Send Password Changed Notification
   */
  static async sendPasswordChangedNotification(to: string, fullName: string) {
    const subject = '🔒 Your AgroAI Account Password Was Changed';
    const html = `
      <div style="font-family: sans-serif; max-width: 540px; margin: 20px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <div style="background: #1e293b; color: white; padding: 12px 18px; border-radius: 8px; font-weight: bold; font-size: 18px; margin-bottom: 20px;">
          Password Updated Successfully
        </div>
        <p>Hello <b>${fullName || 'Farmer'}</b>,</p>
        <p>This is confirmation that the password for your AgroAI account (<b>${to}</b>) was recently changed.</p>
        <p style="font-size: 12px; color: #dc2626; font-weight: bold;">If you did not initiate this change, your account may be compromised. Please reset your password immediately or contact our security officer.</p>
        <p style="font-size: 12px; color: #64748b;">Timestamp: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">AgroAI Security Team</p>
      </div>
    `;
    return this.dispatchWithFallback({ to, subject, html });
  }

  /**
   * Send Email Verification Link
   */
  static async sendVerificationEmail(to: string, fullName: string, token: string, verificationUrl: string) {
    const subject = '✉️ Verify Your AgroAI Email Address';
    const html = `
      <div style="font-family: sans-serif; max-width: 540px; margin: 20px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <div style="background: #168653; color: white; padding: 12px 18px; border-radius: 8px; font-weight: bold; font-size: 18px; margin-bottom: 20px;">
          AgroAI Email Verification
        </div>
        <p>Vanakkam <b>${fullName || 'Farmer'}</b>,</p>
        <p>Please click the button below to verify your email address and unlock all farming features:</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${verificationUrl}" style="background: #168653; color: white; padding: 12px 24px; border-radius: 8px; font-weight: bold; text-decoration: none; display: inline-block;">
            Verify Email Address
          </a>
        </div>
        <p style="font-size: 12px; color: #64748b;">Or paste this link in your browser: <br/><code>${verificationUrl}</code></p>
      </div>
    `;
    return this.dispatchWithFallback({ to, subject, html });
  }

  /**
   * Send General Security Alert Email
   */
  static async sendSecurityAlertEmail(to: string, fullName: string, alertMessage: string) {
    const subject = '⚠️ [Security Alert] AgroAI Account Activity';
    const html = `
      <div style="font-family: sans-serif; max-width: 540px; margin: 20px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <div style="background: #ea580c; color: white; padding: 12px 18px; border-radius: 8px; font-weight: bold; font-size: 18px; margin-bottom: 20px;">
          Security Alert
        </div>
        <p>Hello <b>${fullName || 'Farmer'}</b>,</p>
        <p>${alertMessage}</p>
        <p style="font-size: 12px; color: #64748b;">Timestamp: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
      </div>
    `;
    return this.dispatchWithFallback({ to, subject, html });
  }
}

