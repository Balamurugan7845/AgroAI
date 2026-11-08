import { Router } from 'express';
import multer from 'multer';
import { PredictionsController } from '../controllers/predictions.controller';
import { optionalAuthenticateToken } from '../middleware/auth';
import { rateLimiters } from '../middleware/rateLimiter';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

export const predictionsRouter = Router();

predictionsRouter.use(optionalAuthenticateToken);

// ML Agronomic Inference Endpoints with Production Rate Limiting
predictionsRouter.post('/crops', rateLimiters.cropPrediction, PredictionsController.recommendCrops);
predictionsRouter.post('/disease-detect', rateLimiters.diseaseDetection, upload.single('file'), PredictionsController.detectDisease);
predictionsRouter.post('/yield', rateLimiters.yieldPrediction, PredictionsController.predictYield);
predictionsRouter.get('/history', PredictionsController.getHistory);
