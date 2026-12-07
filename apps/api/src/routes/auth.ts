import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth';
import { rateLimiters } from '../middleware/rateLimiter';

export const authRouter = Router();

// ==========================================
// PUBLIC AUTHENTICATION ENDPOINTS
// ==========================================

// Standard Email & Password Login with Rate Limiting & 2FA Detection
authRouter.post('/login', rateLimiters.login, AuthController.login);

// Google Sign-In & Sign-Up via Supabase OAuth
authRouter.post('/google', rateLimiters.login, AuthController.googleAuth);

// Farmer & Expert Registration
authRouter.post('/register', rateLimiters.register, AuthController.register);

// 2FA Challenge Verification during Login (TOTP, Recovery Code, Email OTP)
authRouter.post('/mfa/challenge', rateLimiters.login, AuthController.mfaChallenge);

// Email OTP Dispatch for Login Challenge
authRouter.post('/mfa/email-otp/request', rateLimiters.login, AuthController.requestEmailOtp);

// Secure Password Reset Workflows
authRouter.post('/forgot-password', rateLimiters.passwordReset, AuthController.forgotPassword);
authRouter.post('/reset-password', rateLimiters.passwordReset, AuthController.resetPassword);

// Email Verification Confirmation
authRouter.post('/verify-email/confirm', AuthController.confirmEmail);

// ==========================================
// PROTECTED USER & SECURITY ENDPOINTS
// ==========================================

// User Profile & Preferences
authRouter.get('/me', authenticateToken, AuthController.getProfile);

// Request / Resend Email Verification Link
authRouter.post('/verify-email/send', authenticateToken, AuthController.sendVerificationEmail);

// Security Settings & MFA Status
authRouter.get('/security/settings', authenticateToken, AuthController.getSecuritySettings);

// Multi-Factor Authentication (TOTP Authenticator App)
authRouter.post('/mfa/enroll', authenticateToken, AuthController.enrollTotp);
authRouter.post('/mfa/verify', authenticateToken, AuthController.verifyTotp);
authRouter.post('/mfa/disable', authenticateToken, AuthController.disableMfa);
authRouter.post('/mfa/regenerate-recovery-codes', authenticateToken, AuthController.regenerateRecoveryCodes);

// Session & Device Management
authRouter.get('/security/sessions', authenticateToken, AuthController.getSessions);
authRouter.post('/security/sessions/revoke', authenticateToken, AuthController.revokeSession);
authRouter.post('/security/sessions/revoke-others', authenticateToken, AuthController.revokeOtherSessions);

// Security Audit Logs
authRouter.get('/security/audit-logs', authenticateToken, AuthController.getAuditLogs);

// Authenticated Password Change
authRouter.post('/password/change', authenticateToken, AuthController.changePassword);
