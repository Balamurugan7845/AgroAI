import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth';

export const authRouter = Router();

// Public Authentication Endpoints
authRouter.post('/login', AuthController.login);
authRouter.post('/register', AuthController.register);
authRouter.post('/forgot-password', AuthController.forgotPassword);
authRouter.post('/reset-password', AuthController.resetPassword);

// Protected Authentication Endpoints
authRouter.get('/me', authenticateToken, AuthController.getProfile);
