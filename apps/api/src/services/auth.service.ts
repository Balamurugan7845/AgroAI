import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../config/db';
import { config } from '../config/env';
import { RoleEnum } from '@prisma/client';
import { RegisterRequestDTO, LoginRequestDTO, AuthResponseDTO, UserDTO } from '../models/user.model';
import { SecurityService } from './security.service';
import { EmailService } from './email.service';

const PASSWORD_RESET_TOKENS = new Map<string, { email: string; expiresAt: number }>();
const EMAIL_VERIFICATION_TOKENS = new Map<string, { userId: string; expiresAt: number }>();

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString('hex');
    const derivedKey = await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(password, salt, 64, (err, key) => {
        if (err) reject(err);
        else resolve(key);
      });
    });
    return `scrypt$${salt}$${derivedKey.toString('hex')}`;
  }

  static async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    if (!storedHash) return false;
    if (!storedHash.startsWith('scrypt$')) {
      return storedHash === password;
    }

    const [, salt, expectedHex] = storedHash.split('$');
    if (!salt || !expectedHex) return false;
    const actual = await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(password, salt, 64, (err, key) => {
        if (err) reject(err);
        else resolve(key);
      });
    });
    const expected = Buffer.from(expectedHex, 'hex');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  static generateToken(user: { id: string; email: string; role: string; fullName: string }): string {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role, fullName: user.fullName },
      config.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  static formatUserDTO(user: any): UserDTO {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      full_name: user.fullName,
      phoneNumber: user.phoneNumber,
      phone_number: user.phoneNumber,
      role: user.role,
      avatarUrl: user.avatarUrl,
      preferredLanguage: user.preferredLanguage || 'en',
      preferred_language: user.preferredLanguage || 'en',
      isActive: user.isActive !== false,
      isEmailVerified: user.isEmailVerified === true,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  static async authenticateUser(
    dto: LoginRequestDTO,
    context?: { ipAddress?: string; userAgent?: string; device?: string; browser?: string }
  ): Promise<any> {
    const email = (dto.email || '').toLowerCase().trim();
    const password = dto.password || '';

    if (!email) {
      throw new Error('Email address is required.');
    }
    if (!password) {
      throw new Error('Password is required.');
    }

    let user: any = null;
    try {
      user = await prisma.user.findUnique({
        where: { email },
        include: { userSecuritySettings: true },
      });
    } catch (e: any) {
      // Automatic retry on idle Supabase pooler reconnect
      if (e?.message?.includes('closed the connection') || e?.message?.includes('connection') || e?.code === 'P1001') {
        await new Promise((r) => setTimeout(r, 200));
        user = await prisma.user.findUnique({
          where: { email },
          include: { userSecuritySettings: true },
        });
      } else {
        throw e;
      }
    }

    if (!user) {
      await SecurityService.recordAuditLog(
        undefined,
        'LOGIN_FAILED',
        'FAILURE',
        context?.ipAddress,
        context?.userAgent,
        { email, reason: 'User not found' }
      );
      throw new Error('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new Error('This account has been deactivated. Please contact support.');
    }

    const isValid = await this.verifyPassword(password, user.passwordHash);
    if (!isValid) {
      await SecurityService.recordAuditLog(
        user.id,
        'LOGIN_FAILED',
        'FAILURE',
        context?.ipAddress,
        context?.userAgent,
        { email, reason: 'Password mismatch' }
      );
      throw new Error('Invalid email or password.');
    }

    // Check if user has Two-Factor Authentication (2FA) enabled
    const security = user.userSecuritySettings;
    if (security && security.twoFactorEnabled) {
      // Generate temporary MFA verification challenge token (valid 5 minutes)
      const mfaToken = jwt.sign(
        { userId: user.id, email: user.email, purpose: 'mfa_challenge' },
        config.JWT_SECRET,
        { expiresIn: '5m' }
      );

      await SecurityService.recordAuditLog(
        user.id,
        'LOGIN_MFA_CHALLENGE',
        'CHALLENGED',
        context?.ipAddress,
        context?.userAgent,
        { method: security.twoFactorMethod }
      );

      return {
        mfa_required: true,
        mfa_token: mfaToken,
        mfa_method: security.twoFactorMethod || 'TOTP',
        user: this.formatUserDTO(user),
      };
    }

    // MFA not required or disabled: complete login
    const token = this.generateToken(user);

    // Register active user session
    await SecurityService.registerSession(
      user.id,
      token,
      context?.ipAddress,
      context?.userAgent,
      context?.device,
      context?.browser
    );

    // Record audit event
    await SecurityService.recordAuditLog(
      user.id,
      'LOGIN_SUCCESS',
      'SUCCESS',
      context?.ipAddress,
      context?.userAgent,
      { method: 'PASSWORD' }
    );

    return {
      mfa_required: false,
      access_token: token,
      token_type: 'bearer',
      user: this.formatUserDTO(user),
    };
  }

  static async registerFarmer(dto: RegisterRequestDTO): Promise<AuthResponseDTO> {
    const email = (dto.email || '').toLowerCase().trim();
    const password = dto.password || '';
    const fullName = (dto.fullName || dto.full_name || '').trim();
    const phoneNumber = (dto.phoneNumber || dto.phone_number || '').trim() || undefined;
    const preferredLanguage = (dto.preferredLanguage || dto.preferred_language || 'en').toLowerCase() === 'ta' ? 'ta' : 'en';

    if (!email || !email.includes('@')) {
      throw new Error('A valid email address is required.');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }
    if (!fullName || fullName.length < 2) {
      throw new Error('Full name is required (at least 2 characters).');
    }

    // Security Hardening: Public registrations cannot self-elevate to administrative roles
    let userRole: RoleEnum = RoleEnum.FARMER;
    const requestedRole = (dto.role || '').toUpperCase().replace(/[\s-]/g, '_');
    if (requestedRole === RoleEnum.EXPERT) {
      userRole = RoleEnum.EXPERT;
    } else {
      userRole = RoleEnum.FARMER;
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const createdUser = await prisma.user.create({
      data: {
        email,
        fullName,
        passwordHash: await this.hashPassword(password),
        phoneNumber,
        preferredLanguage,
        role: userRole,
        isActive: true,
      },
    });

    try {
      await prisma.userPreference.create({
        data: {
          userId: createdUser.id,
          theme: 'light',
          accentColor: 'forest',
          language: preferredLanguage,
        },
      });
    } catch (_) {}

    const token = this.generateToken(createdUser);
    return {
      access_token: token,
      token_type: 'bearer',
      user: this.formatUserDTO(createdUser),
    };
  }

  static createPasswordResetToken(email: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    PASSWORD_RESET_TOKENS.set(token, {
      email: email.toLowerCase().trim(),
      expiresAt: Date.now() + 1000 * 60 * 60, // 1 hour
    });
    return token;
  }

  static async resetPasswordWithToken(token: string, newPassword: string): Promise<boolean> {
    const record = PASSWORD_RESET_TOKENS.get(token);
    if (!record || record.expiresAt < Date.now()) {
      return false;
    }

    const newHash = await this.hashPassword(newPassword);
    const updatedUser = await prisma.user.update({
      where: { email: record.email },
      data: { passwordHash: newHash },
    });

    PASSWORD_RESET_TOKENS.delete(token);

    // Send security notification email
    EmailService.sendPasswordChangedNotification(updatedUser.email, updatedUser.fullName).catch(() => null);
    await SecurityService.recordAuditLog(updatedUser.id, 'PASSWORD_RESET', 'SUCCESS');

    return true;
  }

  /**
   * Password Update from Security Settings (Requires Current Password)
   */
  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<boolean> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) {
      throw new Error('User account not found or has no local password configured.');
    }

    const isCurrentValid = await this.verifyPassword(currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      await SecurityService.recordAuditLog(userId, 'PASSWORD_CHANGE', 'FAILURE', ipAddress, userAgent, {
        reason: 'Current password incorrect',
      });
      throw new Error('The current password entered is incorrect.');
    }

    if (!newPassword || newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.');
    }

    const newHash = await this.hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    await SecurityService.recordAuditLog(userId, 'PASSWORD_CHANGE', 'SUCCESS', ipAddress, userAgent);
    EmailService.sendPasswordChangedNotification(user.email, user.fullName).catch(() => null);

    return true;
  }

  /**
   * Completes login after successful MFA Challenge verification
   */
  static async completeMfaLogin(
    mfaToken: string,
    verificationCode: string,
    ipAddress?: string,
    userAgent?: string,
    device?: string,
    browser?: string
  ) {
    let decoded: any;
    try {
      decoded = jwt.verify(mfaToken, config.JWT_SECRET);
    } catch (_) {
      throw new Error('MFA challenge session has expired. Please sign in again.');
    }

    if (decoded.purpose !== 'mfa_challenge' || !decoded.userId) {
      throw new Error('Invalid MFA token payload.');
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user || !user.isActive) {
      throw new Error('User account not found or inactive.');
    }

    // Verify TOTP or Recovery Code
    await SecurityService.verifyMfaChallenge(user.id, verificationCode, ipAddress, userAgent);

    // Issue permanent session token
    const token = this.generateToken(user);

    await SecurityService.registerSession(
      user.id,
      token,
      ipAddress,
      userAgent,
      device,
      browser
    );

    return {
      access_token: token,
      token_type: 'bearer',
      user: this.formatUserDTO(user),
    };
  }

  /**
   * Generates email verification token and sends verification link
   */
  static async sendVerificationEmail(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.email) {
      throw new Error('User not found.');
    }

    if (user.isEmailVerified) {
      return { success: true, message: 'Email address is already verified.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    EMAIL_VERIFICATION_TOKENS.set(token, {
      userId,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    });

    const verificationUrl = `${config.FRONTEND_URL}/verify-email?token=${token}`;
    await EmailService.sendVerificationEmail(user.email, user.fullName, token, verificationUrl);

    return {
      success: true,
      message: `Verification link sent to ${user.email}.`,
    };
  }

  /**
   * Confirms email address with verification token
   */
  static async verifyEmailWithToken(token: string): Promise<boolean> {
    const record = EMAIL_VERIFICATION_TOKENS.get(token);
    if (!record || record.expiresAt < Date.now()) {
      return false;
    }

    await prisma.user.update({
      where: { id: record.userId },
      data: { isEmailVerified: true },
    });

    EMAIL_VERIFICATION_TOKENS.delete(token);
    return true;
  }
}
