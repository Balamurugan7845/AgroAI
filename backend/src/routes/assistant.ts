import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { AssistantController } from '../controllers/assistant.controller';

export const assistantRouter = Router();

assistantRouter.use(authenticateToken);

// Assistant Chat & Safe Decision Endpoints
assistantRouter.post('/chat', AssistantController.chat);
assistantRouter.post('/actions/confirm', AssistantController.confirmAction);
