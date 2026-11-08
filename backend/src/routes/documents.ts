import { Router } from 'express';
import { DocumentsController } from '../controllers/documents.controller';
import { authenticateToken } from '../middleware/auth';
import { rateLimiters } from '../middleware/rateLimiter';

export const documentsRouter = Router();

documentsRouter.use(authenticateToken);

// Farmer Document Vault Endpoints with Upload Rate Limiting
documentsRouter.get('/', DocumentsController.listDocuments);
documentsRouter.get('/schemes/:schemeId/match', DocumentsController.matchSchemeDocuments);
documentsRouter.post('/', rateLimiters.documentUpload, DocumentsController.uploadDocument);
documentsRouter.post('/upload', rateLimiters.documentUpload, DocumentsController.uploadDocument);
documentsRouter.delete('/:id', DocumentsController.deleteDocument);
documentsRouter.get('/:id/view', DocumentsController.viewDocument);
documentsRouter.get('/:id/download', DocumentsController.downloadDocument);
