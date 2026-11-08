import { Router } from 'express';
import { DecisionCenterController } from '../controllers/decisionCenter.controller';
import { authenticateToken } from '../middleware/auth';

export const decisionCenterRouter = Router();

decisionCenterRouter.use(authenticateToken);

// Agronomic Decision Center Endpoints
decisionCenterRouter.get(['/overview', '/dossier', '/'], DecisionCenterController.getOverview);
