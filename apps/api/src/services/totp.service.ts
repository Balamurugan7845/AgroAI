/**
 * AgroAI – Cryptographic Two-Factor Authentication (2FA) Service
 * Standards-compliant RFC 6238 TOTP (Time-Based One-Time Password) & Base32 engine.
 * Fully compatible with Google Authenticator, Microsoft Authenticator, Authy, etc.
 */

import crypto from 'crypto';
import QRCode from 'qrcode';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export class TotpService {
  /**
   * Encodes a buffer into RFC 4648 Base32 string
   */
  static base32Encode(buffer: Buffer): string {
    let bits = 0;
    let value = 0;
    let output = '';

    for (let i = 0; i < buffer.length; i++) {
      value = (value << 8) | buffer[i];
      bits += 8;

      while (bits >= 5) {
        output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }

    if (bits > 0) {
      output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    }

    return output;
  }

  /**
   * Decodes an RFC 4648 Base32 string into Buffer
   */
  static base32Decode(input: string): Buffer {
    const cleaned = input.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
    let bits = 0;
    let value = 0;
    const output: number[] = [];

    for (let i = 0; i < cleaned.length; i++) {
      const char = cleaned[i];
      const index = BASE32_ALPHABET.indexOf(char);
      if (index === -1) {
        throw new Error(`Invalid Base32 character: ${char}`);
      }

      value = (value << 5) | index;
      bits += 5;

      if (bits >= 8) {
        output.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }

    return Buffer.from(output);
  }

  /**
   * Generates a 160-bit (20 bytes) cryptographically secure random base32 secret
   */
  static generateSecret(): string {
    const randomBytes = crypto.randomBytes(20);
    return this.base32Encode(randomBytes);
  }

  /**
   * Generates a 6-digit TOTP code for a given timestamp and secret
   */
  static generateToken(secret: string, timestampMs = Date.now(), stepSeconds = 30): string {
    const counter = Math.floor(timestampMs / 1000 / stepSeconds);
    const key = this.base32Decode(secret);

    const counterBuffer = Buffer.alloc(8);
    counterBuffer.writeBigInt64BE(BigInt(counter), 0);

    const hmac = crypto.createHmac('sha1', key);
    hmac.update(counterBuffer);
    const digest = hmac.digest();

    const offset = digest[digest.length - 1] & 0x0f;
    const code =
      ((digest[offset] & 0x7f) << 24) |
      ((digest[offset + 1] & 0xff) << 16) |
      ((digest[offset + 2] & 0xff) << 8) |
      (digest[offset + 3] & 0xff);

    const otp = (code % 1000000).toString().padStart(6, '0');
    return otp;
  }

  /**
   * Verifies an entered 6-digit TOTP code with time-step drift tolerance (±1 step, i.e. ±30s)
   */
  static verifyToken(token: string, secret: string, window = 1): boolean {
    if (!token || !secret) return false;
    const cleanToken = token.trim().replace(/\s+/g, '');
    if (cleanToken.length !== 6 || !/^\d{6}$/.test(cleanToken)) return false;

    const currentTimeMs = Date.now();
    const stepSeconds = 30;

    for (let errorWindow = -window; errorWindow <= window; errorWindow++) {
      const checkTimeMs = currentTimeMs + errorWindow * stepSeconds * 1000;
      const calculatedToken = this.generateToken(secret, checkTimeMs, stepSeconds);

      if (crypto.timingSafeEqual(Buffer.from(cleanToken), Buffer.from(calculatedToken))) {
        return true;
      }
    }

    return false;
  }

  /**
   * Builds the official otpauth:// URI recognized by Google Authenticator, Authy & Microsoft Authenticator
   */
  static generateOtpAuthUri(email: string, secret: string, issuer = 'AgroAI'): string {
    const encodedIssuer = encodeURIComponent(issuer);
    const encodedEmail = encodeURIComponent(email);
    return `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;
  }

  /**
   * Generates a high-contrast QR Code Data URL from an otpauth URI
   */
  static async generateQrCodeDataUrl(otpAuthUri: string): Promise<string> {
    return QRCode.toDataURL(otpAuthUri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 256,
      color: {
        dark: '#101B14',
        light: '#FFFFFF',
      },
    });
  }

  /**
   * Generates a batch of 8 single-use high-entropy recovery codes
   * Formatted e.g. "8A2F-9C31"
   */
  static generateRecoveryCodes(count = 8): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      const code = `${randomHex.slice(0, 4)}-${randomHex.slice(4, 8)}`;
      codes.push(code);
    }
    return codes;
  }

  /**
   * Hashes a recovery code with SHA-256 for secure database storage
   */
  static hashRecoveryCode(code: string): string {
    const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    return crypto.createHash('sha256').update(cleanCode).digest('hex');
  }

  /**
   * Verifies an entered recovery code against a stored SHA-256 hash
   */
  static verifyRecoveryCode(enteredCode: string, storedHash: string): boolean {
    const enteredHash = this.hashRecoveryCode(enteredCode);
    return crypto.timingSafeEqual(Buffer.from(enteredHash), Buffer.from(storedHash));
  }
}
