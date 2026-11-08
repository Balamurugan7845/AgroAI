import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { authenticateToken } from '../middleware/auth';

export const settingsRouter = Router();

settingsRouter.use(authenticateToken);

// User Preferences & Settings Endpoints
settingsRouter.get('/', SettingsController.getSettings);
settingsRouter.put('/', SettingsController.updateSettings);
