import { Router } from 'express';
import { FarmsController } from '../controllers/farms.controller';
import { authenticateToken } from '../middleware/auth';

export const farmsRouter = Router();

farmsRouter.use(authenticateToken);

// Farm Management Endpoints
farmsRouter.get('/', FarmsController.getAllFarms);
farmsRouter.post('/', FarmsController.createFarm);
farmsRouter.get('/:id', FarmsController.getFarmById);
farmsRouter.get('/:id/plots', FarmsController.getPlots);
farmsRouter.post('/:id/plots', FarmsController.createPlot);
farmsRouter.get('/:id/plans', FarmsController.getPlans);
farmsRouter.get('/:id/expenses', FarmsController.getExpenses);
farmsRouter.post('/:id/expenses', FarmsController.addExpense);
farmsRouter.get('/:id/profitability', FarmsController.getProfitability);
