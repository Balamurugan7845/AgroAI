import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { AssistantController } from '../controllers/assistant.controller';
import { rateLimiters } from '../middleware/rateLimiter';

export const assistantRouter = Router();

assistantRouter.use(authenticateToken);

// Assistant Chat & Safe Decision Endpoints with Quota Limiting
assistantRouter.post('/chat', rateLimiters.aiChat, AssistantController.chat);
assistantRouter.post('/actions/confirm', AssistantController.confirmAction);
