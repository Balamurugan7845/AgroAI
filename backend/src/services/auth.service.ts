import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../config/db';
import { config } from '../config/env';
import { RoleEnum } from '@prisma/client';
import { RegisterRequestDTO, LoginRequestDTO, AuthResponseDTO, UserDTO } from '../models/user.model';

const PASSWORD_RESET_TOKENS = new Map<string, { email: string; expiresAt: number }>();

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

  static async authenticateUser(dto: LoginRequestDTO): Promise<AuthResponseDTO> {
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
      user = await prisma.user.findUnique({ where: { email } });
    } catch (e: any) {
      // Automatic retry on idle Supabase pooler reconnect
      if (e?.message?.includes('closed the connection') || e?.message?.includes('connection') || e?.code === 'P1001') {
        await new Promise((r) => setTimeout(r, 200));
        user = await prisma.user.findUnique({ where: { email } });
      } else {
        throw e;
      }
    }

    if (!user) {
      throw new Error('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new Error('This account has been deactivated. Please contact support.');
    }

    const isValid = await this.verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid email or password.');
    }

    const token = this.generateToken(user);
    return {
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
    await prisma.user.update({
      where: { email: record.email },
      data: { passwordHash: newHash },
    });

    PASSWORD_RESET_TOKENS.delete(token);
    return true;
  }
}
