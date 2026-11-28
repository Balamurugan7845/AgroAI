import { Router } from 'express';
import { FarmOpsController } from '../controllers/farmOps.controller';
import { authenticateToken } from '../middleware/auth';

export const harvestRouter = Router();

harvestRouter.use(authenticateToken);

harvestRouter.get('/', FarmOpsController.getHarvestRecords);
harvestRouter.post('/', FarmOpsController.createHarvestRecord);
harvestRouter.delete('/:id', FarmOpsController.deleteHarvestRecord);
