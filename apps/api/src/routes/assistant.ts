import { Router } from 'express';
import { optionalAuthenticateToken } from '../middleware/auth';
import { AssistantController } from '../controllers/assistant.controller';
import { rateLimiters } from '../middleware/rateLimiter';

export const assistantRouter = Router();

assistantRouter.use(optionalAuthenticateToken);

// Assistant Chat & Safe Decision Endpoints with Quota Limiting
assistantRouter.post('/chat', rateLimiters.aiChat, AssistantController.chat);
assistantRouter.post('/actions/confirm', AssistantController.confirmAction);
assistantRouter.get('/history', AssistantController.getHistory);
assistantRouter.delete('/history', AssistantController.clearHistory);
