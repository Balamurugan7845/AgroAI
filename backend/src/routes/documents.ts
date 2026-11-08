import { Router } from 'express';
import { DocumentsController } from '../controllers/documents.controller';
import { authenticateToken } from '../middleware/auth';

export const documentsRouter = Router();

documentsRouter.use(authenticateToken);

// Farmer Document Vault Endpoints
documentsRouter.get('/', DocumentsController.listDocuments);
documentsRouter.get('/schemes/:schemeId/match', DocumentsController.matchSchemeDocuments);
documentsRouter.post('/', DocumentsController.uploadDocument);
documentsRouter.post('/upload', DocumentsController.uploadDocument);
documentsRouter.delete('/:id', DocumentsController.deleteDocument);
documentsRouter.get('/:id/view', DocumentsController.viewDocument);
documentsRouter.get('/:id/download', DocumentsController.downloadDocument);
