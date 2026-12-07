import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { CropCycleService } from '../services/crop-cycle.service';
import { FertilizerService } from '../services/fertilizer.service';
import { CropExpenseService } from '../services/crop-expense.service';
import { CropBudgetService } from '../services/crop-budget.service';
import { CropProfitIntelligenceService } from '../services/crop-profit-intelligence.service';
import { prisma } from '../config/db';

export class CropIntelligenceController {
  // ================= CROP CYCLES & TIMELINE =================

  static async createCropCycle(req: AuthRequest, res: Response) {
    try {
      const cycle = await CropCycleService.createCropCycle(req.body);
      res.status(201).json({ success: true, cycle });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create crop cycle' });
    }
  }

  static async getCropCycles(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const cycles = await CropCycleService.getCropCyclesByFarm(farmId, req.query.status as string);
      res.json({ success: true, cycles });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch crop cycles' });
    }
  }

  static async getCropCycleById(req: AuthRequest, res: Response) {
    try {
      const cycle = await CropCycleService.getCropCycleById(req.params.id);
      if (!cycle) {
        return res.status(404).json({ error: 'Crop cycle not found' });
      }
      res.json({ success: true, cycle });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch crop cycle' });
    }
  }

  static async updateCropCycleStage(req: AuthRequest, res: Response) {
    try {
      const { currentGrowthStage, status, actualHarvestDate, actualYieldKg } = req.body;
      const updated = await CropCycleService.updateCropCycleStage(
        req.params.id,
        currentGrowthStage,
        status,
        actualHarvestDate ? new Date(actualHarvestDate) : undefined,
        actualYieldKg
      );
      res.json({ success: true, cycle: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to update crop cycle stage' });
    }
  }

  static async addCropActivity(req: AuthRequest, res: Response) {
    try {
      const activity = await CropCycleService.addCropActivity({
        cropCycleId: req.params.id,
        ...req.body,
      });
      res.status(201).json({ success: true, activity });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to add crop activity' });
    }
  }

  // ================= FERTILIZER MANAGEMENT =================

  static async getFertilizerCatalogue(req: AuthRequest, res: Response) {
    try {
      const category = req.query.category as string;
      const catalogue = await FertilizerService.listCatalogue(category);
      res.json({ success: true, count: catalogue.length, catalogue });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch fertilizer catalogue' });
    }
  }

  static async recordFertilizerPurchase(req: AuthRequest, res: Response) {
    try {
      const inventory = await FertilizerService.recordPurchase(req.body);
      res.status(201).json({
        success: true,
        message: 'Fertilizer purchase recorded into inventory and expenses successfully.',
        inventory,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to record fertilizer purchase' });
    }
  }

  static async getFertilizerInventory(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const inventory = await FertilizerService.getInventory(farmId);
      res.json({ success: true, inventory });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch fertilizer inventory' });
    }
  }

  static async getInventoryAlerts(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const alerts = await FertilizerService.getInventoryAlerts(farmId);
      res.json({ success: true, alertsCount: alerts.length, alerts });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch inventory alerts' });
    }
  }

  static async recordFertilizerApplication(req: AuthRequest, res: Response) {
    try {
      const application = await FertilizerService.recordApplication(req.body);
      res.status(201).json({
        success: true,
        message: 'Fertilizer application recorded, nutrients calculated, and inventory updated.',
        application,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to record fertilizer application' });
    }
  }

  static async getFertilizerRecommendation(req: AuthRequest, res: Response) {
    try {
      const recommendation = await FertilizerService.generateRecommendation(req.body);
      res.json({ success: true, recommendation });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to generate fertilizer recommendation' });
    }
  }

  // ================= EXPENSES & BUDGET =================

  static async recordExpense(req: AuthRequest, res: Response) {
    try {
      const expense = await CropExpenseService.recordExpense(req.body);
      res.status(201).json({ success: true, expense });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to record expense' });
    }
  }

  static async getExpenses(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const expenses = await CropExpenseService.getExpenses({
        farmId,
        cropCycleId: req.query.cropCycleId as string,
        plotId: req.query.plotId as string,
        category: req.query.category as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      });
      res.json({ success: true, count: expenses.length, expenses });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch expenses' });
    }
  }

  static async getCategoryWiseExpenseAnalysis(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const analysis = await CropExpenseService.getCategoryWiseBreakdown(
        farmId,
        req.query.cropCycleId as string
      );
      res.json({ success: true, analysis });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch expense analysis' });
    }
  }

  static async getMonthlyExpenseReport(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const year = req.query.year ? parseInt(req.query.year as string, 10) : new Date().getFullYear();
      const report = await CropExpenseService.getMonthlyExpenseReport(farmId, year);
      res.json({ success: true, year, report });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch monthly report' });
    }
  }

  static async setCropBudget(req: AuthRequest, res: Response) {
    try {
      const budget = await CropBudgetService.setCropBudget(req.body);
      res.status(200).json({ success: true, budget });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to set crop budget' });
    }
  }

  static async getBudgetVariance(req: AuthRequest, res: Response) {
    try {
      const variance = await CropBudgetService.getBudgetVariance(req.params.cropCycleId);
      if (!variance) {
        return res.status(404).json({ error: 'Budget variance not found for this crop cycle' });
      }
      res.json({ success: true, variance });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch budget variance' });
    }
  }

  // ================= CROP PROFIT INTELLIGENCE =================

  static async generateProfitEstimate(req: AuthRequest, res: Response) {
    try {
      const estimate = await CropProfitIntelligenceService.generateProfitIntelligence(req.body);
      res.json({ success: true, estimate });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to generate profit estimate' });
    }
  }

  static async simulateProfit(req: AuthRequest, res: Response) {
    try {
      const simulation = CropProfitIntelligenceService.simulateInteractive(req.body);
      res.json({ success: true, simulation });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Simulation error' });
    }
  }

  static async getLiveProfitDashboard(req: AuthRequest, res: Response) {
    try {
      const farmId = (req.query.farmId as string) || (req.user?.id ? (await prisma.farm.findFirst({ where: { userId: req.user.id } }))?.id : undefined);
      if (!farmId) {
        return res.status(400).json({ error: 'farmId is required' });
      }
      const dashboard = await CropProfitIntelligenceService.getLiveProfitTrackingDashboard(farmId);
      res.json({ success: true, dashboard });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch live profit dashboard' });
    }
  }

  static async recordCropSale(req: AuthRequest, res: Response) {
    try {
      const {
        farmId,
        cropCycleId,
        saleDate,
        commodity,
        quantityQuintals,
        ratePerQuintalInr,
        deductionsInr,
        buyerName,
        marketName,
        paymentStatus,
        receiptNumber,
        notes,
      } = req.body;

      const gross = quantityQuintals * ratePerQuintalInr;
      const net = gross - (deductionsInr || 0);

      const sale = await prisma.cropSale.create({
        data: {
          farmId,
          cropCycleId,
          saleDate: saleDate ? new Date(saleDate) : new Date(),
          commodity,
          quantityQuintals,
          ratePerQuintalInr,
          grossAmountInr: gross,
          deductionsInr: deductionsInr || 0,
          netAmountReceivedInr: net,
          buyerName,
          marketName,
          paymentStatus: paymentStatus || 'RECEIVED',
          receiptNumber,
          notes,
        },
      });

      // Update crop cycle gross revenue and net profit
      const cycle = await prisma.cropCycle.findUnique({ where: { id: cropCycleId } });
      if (cycle) {
        const newGross = cycle.grossRevenueInr + net;
        const newProfit = newGross - cycle.actualSpentInr;
        await prisma.cropCycle.update({
          where: { id: cropCycleId },
          data: {
            grossRevenueInr: newGross,
            netProfitInr: newProfit,
          },
        });
      }

      res.status(201).json({ success: true, sale });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to record crop sale' });
    }
  }
}
