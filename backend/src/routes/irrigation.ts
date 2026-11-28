import { Router } from 'express';
import { IrrigationController } from '../controllers/irrigation.controller';
import { authenticateToken } from '../middleware/auth';

export const irrigationRouter = Router();

// Interactive FAO-56 ETc advisory works publicly and enriches with farm context when authenticated
irrigationRouter.get('/advisory', IrrigationController.getAdvisory);

// Persistent irrigation logs require an authenticated farmer account
irrigationRouter.get('/records', authenticateToken, IrrigationController.listRecords);
irrigationRouter.post('/records', authenticateToken, IrrigationController.createRecord);
irrigationRouter.delete('/records/:id', authenticateToken, IrrigationController.deleteRecord);
