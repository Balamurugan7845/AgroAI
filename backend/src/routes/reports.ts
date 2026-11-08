import { Router } from 'express';
import { ReportsController } from '../controllers/reports.controller';
import { authenticateToken } from '../middleware/auth';

export const reportsRouter = Router();

reportsRouter.use(authenticateToken);

// Agronomic & Farm Reports Endpoints
reportsRouter.get('/farm/:id', ReportsController.getFarmReport);
reportsRouter.get('/farm/:id/csv', ReportsController.downloadFarmCsv);
