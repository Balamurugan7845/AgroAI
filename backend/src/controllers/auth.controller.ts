import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { EmailService } from '../services/email.service';
import { ResponseView } from '../views/response.view';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/db';

export class AuthController {
  /**
   * POST /api/v1/auth/login
   */
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.authenticateUser(req.body);
      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      const msg = err.message || 'Invalid email or password.';
      return ResponseView.error(res, msg, 401);
    }
  }

  /**
   * POST /api/v1/auth/register
   */
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.registerFarmer(req.body);
      // Dispatch welcome email asynchronously via Resend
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
    const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;

    // Dispatch password reset email via Resend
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
}

