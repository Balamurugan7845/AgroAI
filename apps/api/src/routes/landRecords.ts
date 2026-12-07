import { Router } from 'express';
import { LandRecordsController } from '../controllers/landRecords.controller';
import { authenticateToken } from '../middleware/auth';

export const landRecordsRouter = Router();

// Allow optional or required auth
landRecordsRouter.use(authenticateToken);

// Land Records Endpoints
landRecordsRouter.get('/', LandRecordsController.getLandRecords);
landRecordsRouter.post('/upload', LandRecordsController.uploadLandDocument);
landRecordsRouter.post('/ocr-process', LandRecordsController.processOcr);
landRecordsRouter.post('/digitize-fmb', LandRecordsController.digitizeFmb);
landRecordsRouter.post('/confirm', LandRecordsController.confirmLandRecords);
landRecordsRouter.delete('/:id', LandRecordsController.deleteLandRecord);

