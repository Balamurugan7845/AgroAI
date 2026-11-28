import { Router } from 'express';
import { authRouter } from './auth';
import { farmsRouter } from './farms';
import { predictionsRouter } from './predictions';
import { soilRouter } from './soil';
import { diseaseRouter } from './disease';
import { weatherRouter } from './weather';
import { decisionCenterRouter } from './decisionCenter';
import { farmOpsRouter } from './farmOps';
import { marketRouter } from './market';
import { schemesRouter } from './schemes';
import { documentsRouter } from './documents';
import { assistantRouter } from './assistant';
import { settingsRouter } from './settings';
import { adminRouter } from './admin';
import { simulatorRouter } from './simulator';
import { alertsRouter } from './alerts';
import { reportsRouter } from './reports';
import { inventoryRouter } from './inventory';
import { expertsRouter } from './experts';
import { profitRouter } from './profit';
import { datasetsRouter } from './datasets';
import { modelsRouter } from './models';
import { cmsRouter } from './cms';
import { cropsRouter } from './crops';
import { landRecordsRouter } from './landRecords';
import { livestockRouter } from './livestock';
import { voiceRouter } from '../modules/voice/voice.routes';
import { cropIntelligenceRouter } from './crop-intelligence';
import { irrigationRouter } from './irrigation';
import { harvestRouter } from './harvest';
import { AdminController } from '../controllers/admin.controller';

export const apiV1Router = Router();

apiV1Router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'AgroAI Node.js Express Backend',
    version: '2.4.0',
    timestamp: new Date().toISOString(),
  });
});

// Domain Feature Routers
apiV1Router.use('/auth', authRouter);
apiV1Router.use('/farms', farmsRouter);
apiV1Router.use('/predictions', predictionsRouter);
apiV1Router.use('/soil', soilRouter);
apiV1Router.use('/disease', diseaseRouter);
apiV1Router.use('/weather', weatherRouter);
apiV1Router.use('/decision-center', decisionCenterRouter);
apiV1Router.use('/farm-ops', farmOpsRouter);
apiV1Router.use('/market', marketRouter);
apiV1Router.use('/schemes', schemesRouter);
apiV1Router.use('/documents', documentsRouter);
apiV1Router.use('/assistant', assistantRouter);
apiV1Router.use('/settings', settingsRouter);
apiV1Router.use('/admin', adminRouter);
apiV1Router.use('/admin/cms', cmsRouter);
apiV1Router.use('/cms', cmsRouter);
apiV1Router.use('/simulator', simulatorRouter);
apiV1Router.use('/alerts', alertsRouter);
apiV1Router.use('/reports', reportsRouter);
apiV1Router.use('/inventory', inventoryRouter);
apiV1Router.use('/experts', expertsRouter);
apiV1Router.use('/profit', profitRouter);
apiV1Router.use('/datasets', datasetsRouter);
apiV1Router.use('/crops', cropsRouter);
apiV1Router.use('/models', modelsRouter);
apiV1Router.use('/land-records', landRecordsRouter);
apiV1Router.use('/livestock', livestockRouter);
apiV1Router.use('/voice', voiceRouter);
apiV1Router.use('/crop-intelligence', cropIntelligenceRouter);
apiV1Router.use('/crop-cycles', cropIntelligenceRouter);
apiV1Router.use('/fertilizers', cropIntelligenceRouter);
apiV1Router.use('/crop-expenses', cropIntelligenceRouter);
apiV1Router.use('/crop-budgets', cropIntelligenceRouter);
apiV1Router.use('/crop-profit', cropIntelligenceRouter);
apiV1Router.use('/irrigation', irrigationRouter);

// Direct convenient aliases matching frontend client requests
apiV1Router.use('/activities', farmOpsRouter);
apiV1Router.use('/diary', farmOpsRouter);

// Public / Client Read-Only System Settings (e.g. Page Density & Alignment)
apiV1Router.get('/system-settings/:key', AdminController.getSystemSetting);

apiV1Router.use('/calendar', farmOpsRouter);
apiV1Router.use('/harvest', harvestRouter);
apiV1Router.use('/expenses', farmOpsRouter);
apiV1Router.use('/plans', farmOpsRouter);
apiV1Router.use('/planning', farmOpsRouter);
apiV1Router.use('/plots', soilRouter);
