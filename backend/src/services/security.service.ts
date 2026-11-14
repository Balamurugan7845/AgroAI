/**
 * AgroAI – Advanced Security & Multi-Factor Authentication Service
 * Manages 2FA lifecycle, TOTP enrollment, Recovery Codes, Session & Device Security,
 * and Security Audit Trails.
 */

import crypto from 'crypto';
import { prisma } from '../config/db';
import { TotpService } from './totp.service';
import { EmailService } from './email.service';
import { logger } from '../utils/logger';

// Ephemeral store for pending TOTP enrollments awaiting confirmation (expires in 10 mins)
const PENDING_TOTP_ENROLLMENTS = new Map<string, { secret: string; expiresAt: number }>();

// Ephemeral store for Email OTP verification codes (expires in 10 mins)
const EMAIL_OTP_CODES = new Map<string, { code: string; expiresAt: number }>();

export class SecurityService {
  /**
   * Hashes a token's signature or content to store as an indexable session key
   */
  static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Retrieves or initializes a user's security settings
   */
  static async getSecuritySettings(userId: string) {
    let settings = await prisma.userSecuritySettings.findUnique({
      where: { userId },
    });

    if (!settings) {
      settings = await prisma.userSecuritySettings.create({
        data: {
          userId,
          twoFactorEnabled: false,
          twoFactorMethod: 'NONE',
          requireMfaForSensitiveActions: true,
          loginNotificationEmail: true,
        },
      });
    }

    const recoveryCodesCount = await prisma.userRecoveryCode.count({
      where: { userId, isUsed: false },
    });

    return {
      twoFactorEnabled: settings.twoFactorEnabled,
      twoFactorMethod: settings.twoFactorMethod,
      requireMfaForSensitiveActions: settings.requireMfaForSensitiveActions,
      loginNotificationEmail: settings.loginNotificationEmail,
      remainingRecoveryCodes: recoveryCodesCount,
      updatedAt: settings.updatedAt,
    };
  }

  /**
   * Stage 1 of TOTP Enrollment:
   * Generates secret, otpauth URI, and QR code image without activating yet.
   */
  static async startTotpEnrollment(userId: string, userEmail: string) {
    const secret = TotpService.generateSecret();
    const otpAuthUri = TotpService.generateOtpAuthUri(userEmail, secret, 'AgroAI');
    const qrCodeDataUrl = await TotpService.generateQrCodeDataUrl(otpAuthUri);

    // Stage in memory with 10-minute validity
    PENDING_TOTP_ENROLLMENTS.set(userId, {
      secret,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    return {
      secret,
      otpAuthUri,
      qrCodeDataUrl,
      instructions: 'Scan this QR code with Google Authenticator, Microsoft Authenticator, or Authy, then enter the 6-digit code to complete setup.',
    };
  }

  /**
   * Stage 2 of TOTP Enrollment:
   * Validates the verification code before activating 2FA. Generates single-use recovery codes.
   */
  static async verifyAndActivateTotp(userId: string, token: string, ipAddress?: string, userAgent?: string) {
    const pending = PENDING_TOTP_ENROLLMENTS.get(userId);
    if (!pending || pending.expiresAt < Date.now()) {
      throw new Error('MFA enrollment session has expired. Please initiate enrollment again.');
    }

    const isValid = TotpService.verifyToken(token, pending.secret);
    if (!isValid) {
      throw new Error('Invalid verification code. Please check your authenticator app and try again.');
    }

    // Activate 2FA in user settings
    await prisma.userSecuritySettings.upsert({
      where: { userId },
      update: {
        twoFactorEnabled: true,
        twoFactorMethod: 'TOTP',
        totpSecret: pending.secret,
      },
      create: {
        userId,
        twoFactorEnabled: true,
        twoFactorMethod: 'TOTP',
        totpSecret: pending.secret,
      },
    });

    // Invalidate pending staging
    PENDING_TOTP_ENROLLMENTS.delete(userId);

    // Delete any old unused recovery codes
    await prisma.userRecoveryCode.deleteMany({ where: { userId } });

    // Generate 8 new high-entropy single-use recovery codes
    const plainRecoveryCodes = TotpService.generateRecoveryCodes(8);
    const recoveryCodeRecords = plainRecoveryCodes.map((code) => ({
      userId,
      codeHash: TotpService.hashRecoveryCode(code),
      isUsed: false,
    }));

    await prisma.userRecoveryCode.createMany({
      data: recoveryCodeRecords,
    });

    // Record audit event
    await this.recordAuditLog(
      userId,
      'MFA_ENROLLED',
      'SUCCESS',
      ipAddress,
      userAgent,
      { method: 'TOTP', timestamp: new Date().toISOString() }
    );

    // Send security notification email
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user && user.email) {
      EmailService.sendMfaStatusNotification(user.email, user.fullName, true).catch(() => null);
    }

    return {
      success: true,
      message: 'Two-Factor Authentication (TOTP) successfully activated.',
      recoveryCodes: plainRecoveryCodes,
    };
  }

  /**
   * Disables Two-Factor Authentication
   */
  static async disableMfa(userId: string, verificationCode: string, ipAddress?: string, userAgent?: string) {
    const settings = await prisma.userSecuritySettings.findUnique({ where: { userId } });
    if (!settings || !settings.twoFactorEnabled) {
      throw new Error('Two-Factor Authentication is not enabled for this account.');
    }

    // Must supply valid TOTP code or valid recovery code
    let verified = false;
    if (settings.totpSecret && TotpService.verifyToken(verificationCode, settings.totpSecret)) {
      verified = true;
    } else {
      // Check recovery code
      const recoveryHash = TotpService.hashRecoveryCode(verificationCode);
      const codeRecord = await prisma.userRecoveryCode.findFirst({
        where: { userId, codeHash: recoveryHash, isUsed: false },
      });
      if (codeRecord) {
        verified = true;
        await prisma.userRecoveryCode.update({
          where: { id: codeRecord.id },
          data: { isUsed: true, usedAt: new Date() },
        });
      }
    }

    if (!verified) {
      throw new Error('Invalid authentication code or recovery code. Cannot disable 2FA.');
    }

    // Disable 2FA
    await prisma.userSecuritySettings.update({
      where: { userId },
      data: {
        twoFactorEnabled: false,
        twoFactorMethod: 'NONE',
        totpSecret: null,
      },
    });

    // Invalidate all recovery codes
    await prisma.userRecoveryCode.deleteMany({ where: { userId } });

    // Record audit event
    await this.recordAuditLog(
      userId,
      'MFA_DISABLED',
      'SUCCESS',
      ipAddress,
      userAgent,
      { timestamp: new Date().toISOString() }
    );

    // Send security notification email
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user && user.email) {
      EmailService.sendMfaStatusNotification(user.email, user.fullName, false).catch(() => null);
    }

    return {
      success: true,
      message: 'Two-Factor Authentication has been successfully disabled.',
    };
  }

  /**
   * Regenerates new recovery codes for an enrolled user
   */
  static async regenerateRecoveryCodes(userId: string, token: string) {
    const settings = await prisma.userSecuritySettings.findUnique({ where: { userId } });
    if (!settings || !settings.twoFactorEnabled || !settings.totpSecret) {
      throw new Error('Two-Factor Authentication must be enabled to generate recovery codes.');
    }

    const isValid = TotpService.verifyToken(token, settings.totpSecret);
    if (!isValid) {
      throw new Error('Invalid authenticator code. Verification is required to generate new recovery codes.');
    }

    await prisma.userRecoveryCode.deleteMany({ where: { userId } });
    const plainRecoveryCodes = TotpService.generateRecoveryCodes(8);
    const recoveryCodeRecords = plainRecoveryCodes.map((code) => ({
      userId,
      codeHash: TotpService.hashRecoveryCode(code),
      isUsed: false,
    }));

    await prisma.userRecoveryCode.createMany({
      data: recoveryCodeRecords,
    });

    await this.recordAuditLog(userId, 'RECOVERY_CODES_GENERATED', 'SUCCESS', undefined, undefined, {
      count: 8,
    });

    return {
      success: true,
      recoveryCodes: plainRecoveryCodes,
    };
  }

  /**
   * Verifies an MFA challenge during login (TOTP code or backup recovery code)
   */
  static async verifyMfaChallenge(
    userId: string,
    challengeToken: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<{ success: boolean; methodUsed: 'TOTP' | 'RECOVERY_CODE' | 'EMAIL_OTP' }> {
    const settings = await prisma.userSecuritySettings.findUnique({ where: { userId } });
    if (!settings || !settings.twoFactorEnabled) {
      return { success: true, methodUsed: 'TOTP' };
    }

    const cleanInput = challengeToken.trim();

    // 1. Try TOTP code
    if (settings.totpSecret && /^\d{6}$/.test(cleanInput)) {
      if (TotpService.verifyToken(cleanInput, settings.totpSecret)) {
        await this.recordAuditLog(userId, 'LOGIN_MFA_CHALLENGE', 'SUCCESS', ipAddress, userAgent, {
          method: 'TOTP',
        });
        return { success: true, methodUsed: 'TOTP' };
      }
    }

    // 2. Try Email OTP
    const emailOtpRecord = EMAIL_OTP_CODES.get(userId);
    if (emailOtpRecord && emailOtpRecord.expiresAt > Date.now() && emailOtpRecord.code === cleanInput) {
      EMAIL_OTP_CODES.delete(userId);
      await this.recordAuditLog(userId, 'LOGIN_MFA_CHALLENGE', 'SUCCESS', ipAddress, userAgent, {
        method: 'EMAIL_OTP',
      });
      return { success: true, methodUsed: 'EMAIL_OTP' };
    }

    // 3. Try Single-Use Recovery Code
    const cleanRecovery = cleanInput.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanRecovery.length === 8) {
      const codeHash = TotpService.hashRecoveryCode(cleanRecovery);
      const matched = await prisma.userRecoveryCode.findFirst({
        where: { userId, codeHash, isUsed: false },
      });

      if (matched) {
        await prisma.userRecoveryCode.update({
          where: { id: matched.id },
          data: { isUsed: true, usedAt: new Date() },
        });

        await this.recordAuditLog(userId, 'RECOVERY_CODE_USED', 'SUCCESS', ipAddress, userAgent, {
          codeId: matched.id,
        });

        // Notify user via email that a backup recovery code was consumed
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (user && user.email) {
          EmailService.sendSecurityAlertEmail(
            user.email,
            user.fullName,
            'A single-use recovery code was consumed to sign into your AgroAI account. If this was not you, secure your account immediately.'
          ).catch(() => null);
        }

        return { success: true, methodUsed: 'RECOVERY_CODE' };
      }
    }

    await this.recordAuditLog(userId, 'LOGIN_MFA_CHALLENGE', 'FAILURE', ipAddress, userAgent, {
      attemptedInputLength: cleanInput.length,
    });

    throw new Error('Invalid two-factor authentication code or backup recovery code.');
  }

  /**
   * Dispatches a 6-digit numeric OTP to the user's verified email address
   */
  static async requestEmailOtp(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.email) {
      throw new Error('User not found or email address missing.');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    EMAIL_OTP_CODES.set(userId, {
      code: otp,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    });

    await EmailService.sendEmailOtp(user.email, user.fullName, otp);

    return {
      success: true,
      message: `A 6-digit verification code has been dispatched to ${user.email}.`,
      expiresInMinutes: 10,
    };
  }

  /**
   * Registers an active authenticated session in the database
   */
  static async registerSession(
    userId: string,
    token: string,
    ipAddress?: string,
    userAgent?: string,
    device?: string,
    browser?: string
  ) {
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    try {
      await prisma.userSession.upsert({
        where: { tokenHash },
        update: {
          lastActive: new Date(),
          ipAddress: ipAddress || '127.0.0.1',
          device: device || 'Desktop',
          browser: browser || 'Modern Browser',
          isRevoked: false,
        },
        create: {
          userId,
          tokenHash,
          ipAddress: ipAddress || '127.0.0.1',
          device: device || 'Desktop',
          browser: browser || 'Modern Browser',
          expiresAt,
          isRevoked: false,
        },
      });
    } catch (e) {
      logger.warn('[SecurityService] Could not record session: ' + String(e));
    }
  }

  /**
   * Lists all active sessions for a user, indicating which is the current one
   */
  static async getUserSessions(userId: string, currentToken?: string) {
    const currentHash = currentToken ? this.hashToken(currentToken) : '';
    const sessions = await prisma.userSession.findMany({
      where: {
        userId,
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastActive: 'desc' },
      take: 20,
    });

    return sessions.map((s) => ({
      id: s.id,
      device: s.device || 'Desktop Workstation',
      browser: s.browser || 'Browser',
      ipAddress: s.ipAddress || '127.0.0.1',
      lastActive: s.lastActive,
      createdAt: s.createdAt,
      isCurrent: s.tokenHash === currentHash,
    }));
  }

  /**
   * Revokes a specific session by ID
   */
  static async revokeSession(userId: string, sessionId: string) {
    await prisma.userSession.updateMany({
      where: { id: sessionId, userId },
      data: { isRevoked: true },
    });

    await this.recordAuditLog(userId, 'SESSION_REVOKED', 'SUCCESS', undefined, undefined, { sessionId });
    return { success: true, message: 'Session revoked successfully.' };
  }

  /**
   * Revokes all other sessions except the current active token
   */
  static async revokeOtherSessions(userId: string, currentToken: string) {
    const currentHash = this.hashToken(currentToken);
    await prisma.userSession.updateMany({
      where: {
        userId,
        tokenHash: { not: currentHash },
        isRevoked: false,
      },
      data: { isRevoked: true },
    });

    await this.recordAuditLog(userId, 'ALL_OTHER_SESSIONS_REVOKED', 'SUCCESS');
    return { success: true, message: 'All other sessions have been signed out.' };
  }

  /**
   * Checks whether a JWT token has been explicitly revoked
   */
  static async isTokenRevoked(token: string): Promise<boolean> {
    const tokenHash = this.hashToken(token);
    const session = await prisma.userSession.findUnique({
      where: { tokenHash },
    });
    if (session && session.isRevoked) {
      return true;
    }
    return false;
  }

  /**
   * Records an immutable entry in SecurityAuditLog
   */
  static async recordAuditLog(
    userId: string | undefined,
    eventType: string,
    eventStatus: 'SUCCESS' | 'FAILURE' | 'CHALLENGED',
    ipAddress?: string,
    userAgent?: string,
    metadata?: any
  ) {
    try {
      await prisma.securityAuditLog.create({
        data: {
          userId: userId || null,
          eventType,
          eventStatus,
          ipAddress: ipAddress || null,
          userAgent: userAgent ? userAgent.slice(0, 255) : null,
          metadata: metadata || undefined,
        },
      });
    } catch (e) {
      logger.warn('[SecurityService] Audit log write failed: ' + String(e));
    }
  }

  /**
   * Retrieves security audit logs for the user's security dashboard
   */
  static async getAuditLogs(userId: string, limit = 20) {
    return prisma.securityAuditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        eventType: true,
        eventStatus: true,
        ipAddress: true,
        userAgent: true,
        metadata: true,
        createdAt: true,
      },
    });
  }
}
