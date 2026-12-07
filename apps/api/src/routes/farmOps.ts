import { Router } from 'express';
import { FarmOpsController } from '../controllers/farmOps.controller';
import { authenticateToken } from '../middleware/auth';

export const farmOpsRouter = Router();

farmOpsRouter.use(authenticateToken);

// Farm Operations & Diary Endpoints
farmOpsRouter.get(['/', '/diary'], FarmOpsController.getActivities);
farmOpsRouter.post(['/', '/diary'], FarmOpsController.createActivity);
farmOpsRouter.patch(['/:id', '/diary/:id', '/activities/:id'], FarmOpsController.updateActivity);
farmOpsRouter.delete(['/:id', '/diary/:id', '/activities/:id'], FarmOpsController.deleteActivity);

// Farm Expenses Endpoints
farmOpsRouter.get('/expenses', FarmOpsController.getExpenses);
farmOpsRouter.post('/expenses', FarmOpsController.createExpense);
farmOpsRouter.delete('/expenses/:id', FarmOpsController.deleteExpense);
