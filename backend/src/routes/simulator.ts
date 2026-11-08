import { Router } from 'express';
import { SimulatorController } from '../controllers/simulator.controller';
import { authenticateToken } from '../middleware/auth';

export const simulatorRouter = Router();

simulatorRouter.use(authenticateToken);

// Agronomic Climate & Stress Simulator Endpoints
simulatorRouter.get('/crops', SimulatorController.getCrops);
simulatorRouter.get(['/', '/simulate'], SimulatorController.simulateGet);
simulatorRouter.post(['/', '/simulate'], SimulatorController.simulatePost);
