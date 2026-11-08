import { Router } from 'express';
import { ModelsController } from '../controllers/models.controller';
import { optionalAuthenticateToken, authenticateToken } from '../middleware/auth';

export const modelsRouter = Router();

// ML Ops & Model Registry Endpoints
modelsRouter.get('/', optionalAuthenticateToken, ModelsController.getModels);
modelsRouter.post('/:id/train', authenticateToken, ModelsController.trainModel);
modelsRouter.post('/deploy', authenticateToken, ModelsController.deployModel);
modelsRouter.post('/:id/rollback', authenticateToken, ModelsController.rollbackModel);
