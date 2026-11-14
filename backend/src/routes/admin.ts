import { Router } from 'express';
import { authenticateToken, requireRoles } from '../middleware/auth';
import { RoleEnum } from '@prisma/client';
import { AdminController } from '../controllers/admin.controller';
import { rateLimiters } from '../middleware/rateLimiter';

export const adminRouter = Router();

// Re-export constants & helpers for backward compatibility
export {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_DESCRIPTIONS,
  logAudit,
  mapPrismaUserToAdminRecord,
  getRoleMatrixFromDB,
} from '../controllers/admin.controller';

// Global Admin Middleware Guard & Rate Limiting
adminRouter.use(rateLimiters.adminApi);
adminRouter.use(authenticateToken);
adminRouter.use(
  requireRoles([
    RoleEnum.SUPER_ADMIN,
    RoleEnum.ADMIN,
    RoleEnum.CONTENT_MANAGER,
    RoleEnum.SUPPORT_STAFF,
  ])
);

// 1. Overview & Dashboard
adminRouter.get('/overview', AdminController.getOverview);
adminRouter.get('/dashboard', AdminController.getDashboard);

// 2. User Directory & Management (Requires Full Admin Privileges)
adminRouter.get('/users', AdminController.getUsers);
adminRouter.get('/users/:id', AdminController.getUserById);
adminRouter.patch('/users/:id/role', requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), AdminController.updateUserRole);
adminRouter.patch('/users/:id/suspend', requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), AdminController.updateUserStatus);

// 3. RBAC Matrix & Role Management (Requires Super Admin / Admin)
adminRouter.get('/roles', AdminController.getRoles);
adminRouter.post('/roles/reset-defaults', requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), AdminController.resetRoleDefaults);
adminRouter.put('/roles/:role/permissions', requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), AdminController.updateRolePermissions);
adminRouter.post('/roles', requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), AdminController.createRole);
adminRouter.delete('/roles/:role', requireRoles([RoleEnum.SUPER_ADMIN, RoleEnum.ADMIN]), AdminController.deleteRole);

// 4. Audit Trail Logs
adminRouter.get('/audit-logs', AdminController.getAuditLogs);

// 5. Farmers & Experts Directories
adminRouter.get('/farmers', AdminController.getFarmers);
adminRouter.get('/experts', AdminController.getExperts);
adminRouter.get('/documents', AdminController.getFarmerDocuments);
adminRouter.patch('/documents/:id/verify', AdminController.verifyFarmerDocument);
adminRouter.get('/notifications', AdminController.getNotifications);
adminRouter.post('/notifications', AdminController.broadcastNotification);

// 6. AI Assistant & LLM Configuration
adminRouter.get('/assistant/config', AdminController.getAssistantConfig);
adminRouter.put('/assistant/config', AdminController.updateAssistantConfig);
adminRouter.get('/assistant/ollama-models', AdminController.getOllamaModels);
adminRouter.post('/assistant/test-provider', AdminController.testProvider);

// 7. RAG Knowledge Corpus Management
adminRouter.get('/rag/documents', AdminController.getRAGDocuments);
adminRouter.post('/rag/documents/upload', AdminController.uploadRAGDocument);
adminRouter.delete('/rag/documents/:id', AdminController.deleteRAGDocument);

// 8. Schemes Management
adminRouter.get('/schemes', AdminController.getSchemes);
adminRouter.post('/schemes', AdminController.createScheme);
adminRouter.put('/schemes/:id', AdminController.updateScheme);
adminRouter.delete('/schemes/:id', AdminController.deleteScheme);
adminRouter.post('/schemes/:id/transition', AdminController.transitionScheme);

// 8b. Crop Species Management
adminRouter.get('/crops', AdminController.getCrops);
adminRouter.post('/crops', AdminController.createCrop);
adminRouter.put('/crops/:id', AdminController.updateCrop);
adminRouter.delete('/crops/:id', AdminController.deleteCrop);

// 9. AI Predictions Telemetry & Feedback
adminRouter.get('/predictions/models', AdminController.getPredictionModels);
adminRouter.get('/predictions/performance', AdminController.getPredictionPerformance);
adminRouter.get('/predictions', AdminController.getPredictionLogs);
adminRouter.get('/recommendations/rules', AdminController.getRecommendationRules);
adminRouter.get('/ai/feedback', AdminController.getAIFeedback);

// 10. Enterprise System Settings & Screen Alignment/Density
adminRouter.get('/settings/:key', AdminController.getSystemSetting);
adminRouter.put('/settings/:key', AdminController.updateSystemSetting);

