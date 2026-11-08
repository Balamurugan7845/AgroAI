import { Router } from 'express';
import { SoilController } from '../controllers/soil.controller';
import { authenticateToken } from '../middleware/auth';

export const soilRouter = Router();

soilRouter.use(authenticateToken);

// Soil Health & STCR Fertilizer Endpoints
soilRouter.post('/analyze', SoilController.analyze);
soilRouter.get('/plots/:id/soil-records', SoilController.getPlotSoilRecords);
soilRouter.post('/plots/:id/soil-records', SoilController.createPlotSoilRecord);
