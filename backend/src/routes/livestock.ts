import { Router } from 'express';
import { LivestockController } from '../controllers/livestock.controller';
import { authenticateToken } from '../middleware/auth';

export const livestockRouter = Router();

// Dashboard & Aggregations
livestockRouter.get('/dashboard', authenticateToken, LivestockController.getDashboard);

// Government Scheme Directory & Eligibility Checker
livestockRouter.get('/schemes', LivestockController.getSchemes);
livestockRouter.post('/schemes/evaluate-eligibility', LivestockController.evaluateEligibility);
livestockRouter.post('/schemes/apply', authenticateToken, LivestockController.submitApplication);

// Maintenance Cost & Profit Calculator
livestockRouter.post('/calculator/estimate', LivestockController.calculateMaintenance);

// Shed & Infrastructure Planner
livestockRouter.post('/sheds/plan', LivestockController.planShed);

// Animals Registry & Health Records
livestockRouter.get('/animals', authenticateToken, LivestockController.listAnimals);
livestockRouter.post('/animals', authenticateToken, LivestockController.addAnimal);
livestockRouter.delete('/animals/:id', authenticateToken, LivestockController.deleteAnimal);

// Admin Routes
livestockRouter.get('/admin/applications', authenticateToken, LivestockController.listAdminApplications);

