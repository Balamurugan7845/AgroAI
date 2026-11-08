import { Router } from 'express';
import multer from 'multer';
import { PredictionsController } from '../controllers/predictions.controller';
import { optionalAuthenticateToken } from '../middleware/auth';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

export const predictionsRouter = Router();

predictionsRouter.use(optionalAuthenticateToken);

// ML Agronomic Inference Endpoints
predictionsRouter.post('/crops', PredictionsController.recommendCrops);
predictionsRouter.post('/disease-detect', upload.single('file'), PredictionsController.detectDisease);
predictionsRouter.post('/yield', PredictionsController.predictYield);
predictionsRouter.get('/history', PredictionsController.getHistory);
