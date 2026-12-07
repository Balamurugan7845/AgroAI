import { Router } from 'express';
import multer from 'multer';
import { DiseaseController } from '../controllers/disease.controller';
import { optionalAuthenticateToken } from '../middleware/auth';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

export const diseaseRouter = Router();

diseaseRouter.use(optionalAuthenticateToken);

// 1. OpenCV Quality Analysis & AI Pathology Detection
diseaseRouter.post('/detect', upload.single('file'), DiseaseController.detect);

// 2. In-Built AgroAI AI Agronomist Agent Copilot Chat
diseaseRouter.post('/agent/chat', DiseaseController.agentChat);

// 3. Comprehensive Disease Case Escalation Dossier & Email Dispatch
diseaseRouter.post('/cases', DiseaseController.createCase);
diseaseRouter.get('/cases', DiseaseController.getCases);
diseaseRouter.get('/cases/:id', DiseaseController.getCaseById);
diseaseRouter.put('/cases/:id/officer-review', DiseaseController.reviewCaseByOfficer);

// 3. Agricultural Officer Directory
diseaseRouter.get('/officers', DiseaseController.getOfficers);
diseaseRouter.post('/officers', DiseaseController.createOfficer);

// 4. Legacy History
diseaseRouter.get('/history', DiseaseController.getHistory);
