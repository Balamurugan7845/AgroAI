import { Router } from 'express';
import { SchemesController } from '../controllers/schemes.controller';
import { authenticateToken } from '../middleware/auth';

export const schemesRouter = Router();

// Schemes Master & Dossier Endpoints
schemesRouter.get('/', SchemesController.getAllSchemes);
schemesRouter.get('/tracker/my', authenticateToken, SchemesController.getMyTrackers);
schemesRouter.post('/tracker', authenticateToken, SchemesController.addTracker);
schemesRouter.patch('/tracker/:id', authenticateToken, SchemesController.updateTracker);
schemesRouter.delete('/tracker/:id', authenticateToken, SchemesController.deleteTracker);
schemesRouter.post('/check-eligibility', SchemesController.checkGlobalEligibility);
schemesRouter.get('/:id/application-guide', SchemesController.getApplicationGuide);
schemesRouter.get('/:id', SchemesController.getSchemeById);
schemesRouter.post('/:schemeId/eligibility-check', SchemesController.checkSingleSchemeEligibility);
