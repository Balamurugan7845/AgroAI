/**
 * AgroAI – Google OAuth Authentication Service
 * Seamlessly integrates Google Sign-In & Sign-Up via Supabase OAuth,
 * performs account linking, verifies email authenticity, and enforces 2FA when enrolled.
 */

import jwt from 'jsonwebtoken';
import { prisma } from '../config/db';
import { config } from '../config/env';
import { RoleEnum } from '@prisma/client';
import { AuthService } from './auth.service';
import { SecurityService } from './security.service';
import { EmailService } from './email.service';
import { logger } from '../utils/logger';

export interface GoogleAuthPayload {
  email: string;
  fullName?: string;
  avatarUrl?: string;
  supabaseAuthId?: string;
  ipAddress?: string;
  userAgent?: string;
}

export class GoogleAuthService {
  /**
   * Authenticates or registers a user via Google OAuth
   */
  static async handleGoogleAuth(payload: GoogleAuthPayload) {
    const email = (payload.email || '').toLowerCase().trim();
    if (!email || !email.includes('@')) {
      throw new Error('Valid Google email address is required.');
    }

    const fullName = (payload.fullName || email.split('@')[0] || 'AgroAI Farmer').trim();
    const avatarUrl = payload.avatarUrl || null;
    const supabaseAuthId = payload.supabaseAuthId || null;

    // Check if user already exists by email or by supabaseAuthId
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          ...(supabaseAuthId ? [{ supabaseAuthId }] : []),
        ],
      },
      include: {
        userSecuritySettings: true,
      },
    });

    let isNewUser = false;

    if (!user) {
      // 1. Google Sign-Up: Create new user with FARMER role
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          email,
          fullName,
          avatarUrl,
          supabaseAuthId,
          role: RoleEnum.FARMER,
          isEmailVerified: true, // Google emails are pre-verified
          isActive: true,
          preferredLanguage: 'en',
        },
        include: {
          userSecuritySettings: true,
        },
      });

      // Initialize farmer profile and preferences
      try {
        await prisma.farmerProfile.create({
          data: {
            userId: user.id,
            primaryDistrict: 'Thanjavur',
            totalLandAreaAcre: 0.0,
          },
        });
      } catch (_) {}

      try {
        await prisma.userPreference.create({
          data: {
            userId: user.id,
            theme: 'light',
            accentColor: 'forest',
            language: 'en',
          },
        });
      } catch (_) {}

      try {
        await prisma.userSecuritySettings.create({
          data: {
            userId: user.id,
            twoFactorEnabled: false,
            twoFactorMethod: 'NONE',
          },
        });
      } catch (_) {}

      // Dispatch welcome email asynchronously
      EmailService.sendWelcomeEmail(email, fullName).catch(() => null);

      await SecurityService.recordAuditLog(
        user.id,
        'GOOGLE_SIGN_UP',
        'SUCCESS',
        payload.ipAddress,
        payload.userAgent,
        { email, provider: 'google' }
      );
    } else {
      // 2. Existing User: Link supabaseAuthId and update profile image if absent
      if (!user.isActive) {
        throw new Error('This account has been deactivated. Please contact AgroAI support.');
      }

      const updates: any = {};
      if (supabaseAuthId && user.supabaseAuthId !== supabaseAuthId) {
        updates.supabaseAuthId = supabaseAuthId;
      }
      if (!user.avatarUrl && avatarUrl) {
        updates.avatarUrl = avatarUrl;
      }
      if (!user.isEmailVerified) {
        updates.isEmailVerified = true;
      }

      if (Object.keys(updates).length > 0) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: updates,
          include: { userSecuritySettings: true },
        });
      }

      await SecurityService.recordAuditLog(
        user.id,
        'GOOGLE_LOGIN',
        'SUCCESS',
        payload.ipAddress,
        payload.userAgent,
        { email, provider: 'google' }
      );
    }

    // Check if user has Two-Factor Authentication (2FA) enabled
    const security = user.userSecuritySettings || (await prisma.userSecuritySettings.findUnique({ where: { userId: user.id } }));
    if (security && security.twoFactorEnabled) {
      // Issue ephemeral MFA challenge token (valid for 5 minutes)
      const mfaToken = jwt.sign(
        { userId: user.id, purpose: 'mfa_challenge', email: user.email },
        config.JWT_SECRET,
        { expiresIn: '5m' }
      );

      return {
        mfa_required: true,
        mfa_token: mfaToken,
        mfa_method: security.twoFactorMethod || 'TOTP',
        user: AuthService.formatUserDTO(user),
      };
    }

    // Complete session login
    const token = AuthService.generateToken(user);
    await SecurityService.registerSession(
      user.id,
      token,
      payload.ipAddress,
      payload.userAgent,
      'Web Client',
      'Google OAuth Session'
    );

    return {
      mfa_required: false,
      access_token: token,
      token_type: 'bearer',
      user: AuthService.formatUserDTO(user),
      is_new_user: isNewUser,
    };
  }
}
