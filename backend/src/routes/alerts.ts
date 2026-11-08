import { Router } from 'express';
import { AlertsController } from '../controllers/alerts.controller';
import { authenticateToken } from '../middleware/auth';

export const alertsRouter = Router();

alertsRouter.use(authenticateToken);

// Alerts & Agronomic Notifications Endpoints
alertsRouter.get('/', AlertsController.getAlerts);
alertsRouter.patch('/:id/acknowledge', AlertsController.acknowledgeAlert);
