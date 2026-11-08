import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth';
import { rateLimiters } from '../middleware/rateLimiter';

export const authRouter = Router();

// Public Authentication Endpoints with Targeted Rate Limiting
authRouter.post('/login', rateLimiters.login, AuthController.login);
authRouter.post('/register', rateLimiters.register, AuthController.register);
authRouter.post('/forgot-password', rateLimiters.passwordReset, AuthController.forgotPassword);
authRouter.post('/reset-password', rateLimiters.passwordReset, AuthController.resetPassword);

// Protected Authentication Endpoints
authRouter.get('/me', authenticateToken, AuthController.getProfile);
