import { Router } from 'express';
import { ExpertsController } from '../controllers/experts.controller';
import { authenticateToken } from '../middleware/auth';

export const expertsRouter = Router();

// Expert Endpoints
expertsRouter.get('/', ExpertsController.getExperts);
expertsRouter.get('/queries', ExpertsController.getQueries);
expertsRouter.get('/:id', ExpertsController.getExpertById);
expertsRouter.post('/queries', authenticateToken, ExpertsController.createConsultationQuery);
expertsRouter.post('/queries/:id/answer', authenticateToken, ExpertsController.answerConsultationQuery);
