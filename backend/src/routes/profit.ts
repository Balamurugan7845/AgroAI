import { Router } from 'express';
import { ProfitController } from '../controllers/profit.controller';
import { authenticateToken } from '../middleware/auth';

export const profitRouter = Router();

profitRouter.use(authenticateToken);

// Crop Economics & Profit Optimizer Endpoints
profitRouter.post('/analyze', ProfitController.analyze);
profitRouter.post('/simulate-scenario', ProfitController.simulateScenario);
profitRouter.get('/crops', ProfitController.getCrops);
