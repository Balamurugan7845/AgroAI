import { Router } from 'express';
import { CMSController } from '../controllers/cms.controller';
import { authenticateToken, requireRoles } from '../middleware/auth';
import { RoleEnum } from '@prisma/client';

export const cmsRouter = Router();

// Website Customization CMS & Dynamic Navigation Endpoints
cmsRouter.get('/public-config', CMSController.getPublicConfig);
cmsRouter.get('/admin-config', authenticateToken, CMSController.getAdminConfig);
cmsRouter.put('/draft', authenticateToken, requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN, RoleEnum.CONTENT_MANAGER]), CMSController.updateDraft);
cmsRouter.post('/publish', authenticateToken, requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), CMSController.publishDraft);
cmsRouter.get('/revisions', authenticateToken, CMSController.getRevisions);
cmsRouter.post('/rollback/:revisionId', authenticateToken, requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), CMSController.rollback);
cmsRouter.post('/reset-default', authenticateToken, requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN, RoleEnum.CONTENT_MANAGER]), CMSController.resetToDefault);
