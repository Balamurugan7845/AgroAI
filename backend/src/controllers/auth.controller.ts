import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { GoogleAuthService } from '../services/google-auth.service';
import { SecurityService } from '../services/security.service';
import { EmailService } from '../services/email.service';
import { ResponseView } from '../views/response.view';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/db';
import { config } from '../config/env';

export class AuthController {
  /**
   * POST /api/v1/auth/login
   */
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress || '127.0.0.1';
      const userAgent = req.headers['user-agent'] || 'AgroAI Web';

      const result = await AuthService.authenticateUser(req.body, {
        ipAddress,
        userAgent,
        device: req.body.device || 'Desktop Browser',
        browser: req.body.browser || 'Modern Browser',
      });
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      const msg = err.message || 'Invalid email or password.';
      return ResponseView.error(res, msg, 401);
    }
  }

  /**
   * POST /api/v1/auth/google
   * Handles Google Sign-In & Sign-Up via Supabase OAuth
   */
  static async googleAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress || '127.0.0.1';
      const userAgent = req.headers['user-agent'] || 'AgroAI Web';

      const result = await GoogleAuthService.handleGoogleAuth({
        email: req.body.email,
        fullName: req.body.fullName || req.body.full_name,
        avatarUrl: req.body.avatarUrl || req.body.avatar_url,
        supabaseAuthId: req.body.supabaseAuthId || req.body.supabase_auth_id,
        ipAddress,
        userAgent,
      });

      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Google authentication failed.', 400);
    }
  }

  /**
   * POST /api/v1/auth/mfa/challenge
   * Completes login with 6-digit TOTP, Email OTP, or 8-char recovery code
   */
  static async mfaChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const { mfa_token, code } = req.body;
      if (!mfa_token || !code) {
        return ResponseView.error(res, 'MFA challenge token and verification code are required.', 400);
      }

      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await AuthService.completeMfaLogin(
        mfa_token,
        code,
        ipAddress,
        userAgent,
        req.body.device || 'Desktop',
        req.body.browser || 'Browser'
      );

      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'MFA challenge failed.', 401);
    }
  }

  /**
   * POST /api/v1/auth/mfa/enroll
   * Generates secret, otpauth URI, and QR Code Data URL
   */
  static async enrollTotp(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }

      const result = await SecurityService.startTotpEnrollment(req.user.id, req.user.email);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to start MFA enrollment.', 500);
    }
  }

  /**
   * POST /api/v1/auth/mfa/verify
   * Verifies initial TOTP code, activates 2FA, and returns recovery codes
   */
  static async verifyTotp(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const { token } = req.body;
      if (!token) {
        return ResponseView.error(res, '6-digit verification code is required.', 400);
      }

      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await SecurityService.verifyAndActivateTotp(req.user.id, token, ipAddress, userAgent);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to verify MFA code.', 400);
    }
  }

  /**
   * POST /api/v1/auth/mfa/disable
   * Disables 2FA after checking current password or TOTP
   */
  static async disableMfa(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const { code } = req.body;
      if (!code) {
        return ResponseView.error(res, 'Verification code or password is required to disable 2FA.', 400);
      }

      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await SecurityService.disableMfa(req.user.id, code, ipAddress, userAgent);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to disable 2FA.', 400);
    }
  }

  /**
   * POST /api/v1/auth/mfa/regenerate-recovery-codes
   */
  static async regenerateRecoveryCodes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const { token } = req.body;
      if (!token) {
        return ResponseView.error(res, 'Current TOTP code is required.', 400);
      }

      const result = await SecurityService.regenerateRecoveryCodes(req.user.id, token);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Could not regenerate recovery codes.', 400);
    }
  }

  /**
   * POST /api/v1/auth/mfa/email-otp/request
   */
  static async requestEmailOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, email } = req.body;
      let targetUserId = userId;
      if (!targetUserId && email) {
        const u = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
        if (u) targetUserId = u.id;
      }

      if (!targetUserId) {
        return ResponseView.error(res, 'User identification is required.', 400);
      }

      const result = await SecurityService.requestEmailOtp(targetUserId);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to send Email OTP.', 500);
    }
  }

  /**
   * GET /api/v1/auth/security/settings
   */
  static async getSecuritySettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }

      const settings = await SecurityService.getSecuritySettings(req.user.id);
      return ResponseView.json(res, settings, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to retrieve security settings.', 500);
    }
  }

  /**
   * GET /api/v1/auth/security/sessions
   */
  static async getSessions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }

      const token = req.headers['authorization']?.split(' ')[1];
      const sessions = await SecurityService.getUserSessions(req.user.id, token);
      return ResponseView.json(res, sessions, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to retrieve sessions.', 500);
    }
  }

  /**
   * POST /api/v1/auth/security/sessions/revoke
   */
  static async revokeSession(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const { sessionId } = req.body;
      if (!sessionId) {
        return ResponseView.error(res, 'Session ID is required.', 400);
      }

      const result = await SecurityService.revokeSession(req.user.id, sessionId);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to revoke session.', 500);
    }
  }

  /**
   * POST /api/v1/auth/security/sessions/revoke-others
   */
  static async revokeOtherSessions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return ResponseView.error(res, 'Active token required.', 401);
      }

      const result = await SecurityService.revokeOtherSessions(req.user.id, token);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to revoke other sessions.', 500);
    }
  }

  /**
   * GET /api/v1/auth/security/audit-logs
   */
  static async getAuditLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }

      const logs = await SecurityService.getAuditLogs(req.user.id, 25);
      return ResponseView.json(res, logs, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to retrieve audit logs.', 500);
    }
  }

  /**
   * POST /api/v1/auth/password/change
   */
  static async changePassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        return ResponseView.error(res, 'Current and new password are required.', 400);
      }

      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      await AuthService.changePassword(req.user.id, currentPassword, newPassword, ipAddress, userAgent);
      return ResponseView.json(res, { message: 'Password updated successfully. A confirmation email has been sent.' }, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Password update failed.', 400);
    }
  }

  /**
   * POST /api/v1/auth/register
   */
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.registerFarmer(req.body);
      EmailService.sendWelcomeEmail(result.user.email, result.user.fullName).catch(() => null);
      return ResponseView.json(res, result, 201);
    } catch (err: any) {
      const msg = err.message || 'Registration failed.';
      const status = msg.includes('exists') ? 400 : 503;
      return ResponseView.error(res, msg, status);
    }
  }

  /**
   * GET /api/v1/auth/me
   */
  static async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.id) {
        return ResponseView.error(res, 'Authentication required', 401);
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: {
          farmerProfile: true,
          expertProfile: true,
          userPreference: true,
          userSecuritySettings: true,
        },
      });

      if (!user) {
        return ResponseView.error(res, 'User record not found', 404);
      }

      return ResponseView.json(res, AuthService.formatUserDTO(user), 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Internal server error', 500);
    }
  }

  /**
   * POST /api/v1/auth/forgot-password
   */
  static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    const { email } = req.body;
    if (!email) {
      return ResponseView.error(res, 'Email address is required.', 400);
    }

    const resetToken = AuthService.createPasswordResetToken(email);
    const resetUrl = `${config.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const sendResult = await EmailService.sendPasswordResetEmail(email, resetToken, resetUrl);

    return ResponseView.json(res, {
      message: 'Password reset link dispatched via Resend email gateway.',
      reset_token: resetToken,
      reset_url: `/reset-password?token=${resetToken}`,
      email_dispatched: sendResult.success,
    }, 200);
  }

  /**
   * POST /api/v1/auth/reset-password
   */
  static async resetPassword(req: Request, res: Response, next: NextFunction) {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return ResponseView.error(res, 'Valid reset token and password (min 6 chars) are required.', 400);
    }

    const success = await AuthService.resetPasswordWithToken(token, newPassword);
    if (!success) {
      return ResponseView.error(res, 'Invalid or expired password reset token.', 400);
    }

    return ResponseView.json(res, { message: 'Password has been updated successfully.' }, 200);
  }

  /**
   * POST /api/v1/auth/verify-email/send
   */
  static async sendVerificationEmail(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return ResponseView.error(res, 'Authentication required.', 401);
      }
      const result = await AuthService.sendVerificationEmail(req.user.id);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Failed to dispatch verification email.', 500);
    }
  }

  /**
   * POST /api/v1/auth/verify-email/confirm
   */
  static async confirmEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.body;
      if (!token) {
        return ResponseView.error(res, 'Verification token is required.', 400);
      }
      const success = await AuthService.verifyEmailWithToken(token);
      if (!success) {
        return ResponseView.error(res, 'Invalid or expired email verification token.', 400);
      }
      return ResponseView.json(res, { message: 'Email address successfully verified.' }, 200);
    } catch (err: any) {
      return ResponseView.error(res, err.message || 'Verification confirmation failed.', 500);
    }
  }
}
