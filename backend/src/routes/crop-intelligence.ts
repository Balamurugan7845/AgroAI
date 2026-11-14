import { Router } from 'express';
import { CropIntelligenceController } from '../controllers/crop-intelligence.controller';
import { authenticateToken } from '../middleware/auth';

export const cropIntelligenceRouter = Router();

cropIntelligenceRouter.use(authenticateToken);

// 1. Crop Cycles & Timeline
cropIntelligenceRouter.post('/cycles', CropIntelligenceController.createCropCycle);
cropIntelligenceRouter.get('/cycles', CropIntelligenceController.getCropCycles);
cropIntelligenceRouter.get('/cycles/:id', CropIntelligenceController.getCropCycleById);
cropIntelligenceRouter.patch('/cycles/:id/stage', CropIntelligenceController.updateCropCycleStage);
cropIntelligenceRouter.post('/cycles/:id/activities', CropIntelligenceController.addCropActivity);

// 2. Fertilizer Management
cropIntelligenceRouter.get('/fertilizers/catalogue', CropIntelligenceController.getFertilizerCatalogue);
cropIntelligenceRouter.post('/fertilizers/inventory/purchase', CropIntelligenceController.recordFertilizerPurchase);
cropIntelligenceRouter.get('/fertilizers/inventory', CropIntelligenceController.getFertilizerInventory);
cropIntelligenceRouter.get('/fertilizers/inventory/alerts', CropIntelligenceController.getInventoryAlerts);
cropIntelligenceRouter.post('/fertilizers/application', CropIntelligenceController.recordFertilizerApplication);
cropIntelligenceRouter.post('/fertilizers/recommendation', CropIntelligenceController.getFertilizerRecommendation);

// 3. Crop Expenses & Budget
cropIntelligenceRouter.post('/expenses', CropIntelligenceController.recordExpense);
cropIntelligenceRouter.get('/expenses', CropIntelligenceController.getExpenses);
cropIntelligenceRouter.get('/expenses/breakdown', CropIntelligenceController.getCategoryWiseExpenseAnalysis);
cropIntelligenceRouter.get('/expenses/monthly-report', CropIntelligenceController.getMonthlyExpenseReport);
cropIntelligenceRouter.post('/budgets', CropIntelligenceController.setCropBudget);
cropIntelligenceRouter.get('/budgets/variance/:cropCycleId', CropIntelligenceController.getBudgetVariance);

// 4. Crop Profit Intelligence & Simulation
cropIntelligenceRouter.post('/profit/estimate', CropIntelligenceController.generateProfitEstimate);
cropIntelligenceRouter.post('/profit/simulate', CropIntelligenceController.simulateProfit);
cropIntelligenceRouter.get('/profit/live-dashboard', CropIntelligenceController.getLiveProfitDashboard);
cropIntelligenceRouter.post('/profit/sales', CropIntelligenceController.recordCropSale);
