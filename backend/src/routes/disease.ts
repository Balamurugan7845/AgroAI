import { Router } from 'express';
import multer from 'multer';
import { DiseaseController } from '../controllers/disease.controller';
import { optionalAuthenticateToken } from '../middleware/auth';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const diseaseRouter = Router();

diseaseRouter.use(optionalAuthenticateToken);

// Disease Detection & Pathology Endpoints
diseaseRouter.post('/detect', upload.single('file'), DiseaseController.detect);
diseaseRouter.get('/history', DiseaseController.getHistory);
