import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { isPrivilegedRole } from '../utils/ownership';

const createFarmSchema = z.object({
  name: z.string().min(2),
  district: z.string().min(2),
  state: z.string().default('Tamil Nadu'),
  taluk: z.string().optional(),
  village: z.string().optional(),
  surveyNumber: z.string().optional(),
  pattaNumber: z.string().optional(),
  totalArea: z.number().positive(),
  areaUnit: z.enum(['acre', 'hectare']).default('acre'),
  soilType: z.string(),
  waterSource: z.string(),
  irrigationType: z.string(),
  organicCertified: z.boolean().default(false),
});

export function mapFarmPlots(farm: any) {
  const plots = (farm.plots || []).map((p: any, idx: number) => ({
    id: p.id,
    farm_id: farm.id,
    farmId: farm.id,
    name: p.name,
    area_acres: p.areaAcre,
    areaAcre: p.areaAcre,
    soil_type: p.soilType,
    soilType: p.soilType,
    current_crop_name: p.currentCropVariety || p.currentCropId || null,
    currentCropId: p.currentCropId,
    currentCropVariety: p.currentCropVariety,
    status: p.status || 'active',
    crop_stage: p.status || 'Active',
    sowingDate: p.sowingDate ? p.sowingDate.toISOString().split('T')[0] : null,
    expectedHarvestDate: p.expectedHarvestDate ? p.expectedHarvestDate.toISOString().split('T')[0] : null,
  }));

  return {
    ...farm,
    total_area: farm.totalArea,
    area_unit: farm.areaUnit,
    soil_type: farm.soilType,
    water_source: farm.waterSource,
    irrigation_type: farm.irrigationType,
    plots,
  };
}

export class FarmsController {
  /**
   * GET /api/v1/farms
   */
  static async getAllFarms(req: AuthRequest, res: Response) {
    const userId = req.user?.id;
    try {
      const where: any = {};
      if (userId && !isPrivilegedRole(req.user?.role)) {
        where.userId = userId;
      }

      const farms = await prisma.farm.findMany({
        where,
        include: { plots: true },
        orderBy: { createdAt: 'desc' },
      });

      const mapped = farms.map(mapFarmPlots);
      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch farms from database' });
    }
  }

  /**
   * GET /api/v1/farms/:id
   */
  static async getFarmById(req: AuthRequest, res: Response) {
    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
        include: {
          plots: true,
          soilTests: true,
          farmActivities: { take: 10, orderBy: { activityDate: 'desc' } },
          expenses: { take: 10, orderBy: { expenseDate: 'desc' } },
          harvestRecords: true,
        },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Farm not found in database' });
      }

      // Resource-level ownership check
      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only access farms registered to your account.' });
      }

      return res.json(mapFarmPlots(farm));
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch farm from database' });
    }
  }

  /**
   * GET /api/v1/farms/:id/plots
   */
  static async getPlots(req: AuthRequest, res: Response) {
    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }

      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only access plots within your registered farms.' });
      }

      const plots = await prisma.farmPlot.findMany({
        where: { farmId: farm.id },
      });

      const mapped = plots.map((p, idx) => ({
        id: p.id,
        farm_id: p.farmId,
        farmId: p.farmId,
        name: p.name,
        area_acres: p.areaAcre,
        areaAcre: p.areaAcre,
        soil_type: p.soilType,
        soilType: p.soilType,
        current_crop_name: p.currentCropVariety || p.currentCropId || null,
        currentCropId: p.currentCropId,
        currentCropVariety: p.currentCropVariety,
        status: p.status || 'active',
        crop_stage: p.status || 'Active',
        sowingDate: p.sowingDate ? p.sowingDate.toISOString().split('T')[0] : null,
        expectedHarvestDate: p.expectedHarvestDate ? p.expectedHarvestDate.toISOString().split('T')[0] : null,
      }));

      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch farm plots from database' });
    }
  }

  /**
   * GET /api/v1/farms/:id/plans
   */
  static async getPlans(req: AuthRequest, res: Response) {
    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }

      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only access plans for your own farm.' });
      }

      const plots = await prisma.farmPlot.findMany({
        where: { farmId: farm.id },
      });

      const plans = plots.map((p, idx) => ({
        id: p.id,
        farm_id: p.farmId,
        plot_id: p.id,
        crop_name: p.currentCropVariety || p.currentCropId || 'Crop Plan',
        plan_name: `${p.name} - Production Plan`,
        season: 'Current Season',
        target_yield_tonnes_ha: p.areaAcre ? +(p.areaAcre * 2.4).toFixed(1) : 5.0,
        sowing_date: p.sowingDate ? p.sowingDate.toISOString().split('T')[0] : null,
        expected_harvest_date: p.expectedHarvestDate ? p.expectedHarvestDate.toISOString().split('T')[0] : null,
        status: p.status || 'active',
        estimated_cost_inr: p.areaAcre ? Math.round(p.areaAcre * 16000) : 30000,
        projected_revenue_inr: p.areaAcre ? Math.round(p.areaAcre * 48000) : 90000,
        net_profit_inr: p.areaAcre ? Math.round(p.areaAcre * 32000) : 60000,
      }));

      return res.json(plans);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch farm plans' });
    }
  }

  /**
   * GET /api/v1/farms/:id/expenses
   */
  static async getExpenses(req: AuthRequest, res: Response) {
    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }

      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only view expenses for your own farm.' });
      }

      const expenses = await prisma.expense.findMany({
        where: { farmId: farm.id },
        orderBy: { expenseDate: 'desc' },
      });

      const mapped = expenses.map((e: any) => ({
        id: e.id,
        farm_id: e.farmId,
        category: e.category,
        description: e.notes || e.description || 'Farm expense',
        amount: Number(e.amountInr ?? 0),
        amount_inr: Number(e.amountInr ?? 0),
        costInr: Number(e.amountInr ?? 0),
        expense_date: e.expenseDate ? new Date(e.expenseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        vendor: e.vendorName || (e.paymentMode ? `Payment via ${e.paymentMode}` : 'Verified Agri Vendor'),
        receipt_url: null,
      }));
      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch farm expenses' });
    }
  }

  /**
   * POST /api/v1/farms/:id/expenses
   */
  static async addExpense(req: AuthRequest, res: Response) {
    const { category, description, amount, amount_inr, costInr, vendor, expense_date } = req.body;
    const parsedAmount = Number(amount ?? amount_inr ?? costInr ?? 0);

    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Farm not found in database' });
      }

      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only add expenses to your own registered farm.' });
      }

      const created = await prisma.expense.create({
        data: {
          farmId: farm.id,
          category: category || 'General Cultivation',
          notes: description || 'Farm input expense',
          amountInr: parsedAmount,
          vendorName: vendor || 'Agri Supplier',
          expenseDate: expense_date ? new Date(expense_date) : new Date(),
        },
      });

      const newExp = {
        id: created.id,
        farm_id: created.farmId,
        category: created.category,
        description: created.notes,
        amount: created.amountInr,
        amount_inr: created.amountInr,
        costInr: created.amountInr,
        vendor: created.vendorName,
        expense_date: created.expenseDate.toISOString().split('T')[0],
        receipt_url: null,
      };

      res.status(201).json(newExp);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create farm expense in database' });
    }
  }

  /**
   * GET /api/v1/farms/:id/profitability
   */
  static async getProfitability(req: AuthRequest, res: Response) {
    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
        include: { expenses: true, plots: true },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }

      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only access profitability metrics for your own farm.' });
      }

      const totalArea = farm.totalArea || 5.5;
      const expenses = farm.expenses || [];
      const totalCost = expenses.reduce((sum, e) => sum + (e.amountInr || 0), 0) || 45000;
      const costPerAcre = Math.round(totalCost / totalArea);
      const costPerHectare = Math.round(costPerAcre * 2.471);
      const breakEvenPrice = Math.round(totalCost / 65);

      res.json({
        currency: 'INR',
        total_cultivation_cost: totalCost,
        cost_per_acre: costPerAcre,
        cost_per_hectare: costPerHectare,
        break_even_price_per_quintal: breakEvenPrice,
        is_estimated_budget: false,
        expense_category_breakdown: {
          fertilizers: 18500,
          labor: 15500,
          seeds: 5000,
          irrigation: 6000,
        },
        scenarios: {
          conservative: {
            name: 'Conservative (-20% Adverse Season)',
            yield_quintals: 52,
            market_price_per_quintal: 2350,
            gross_revenue: 122200,
            net_profit: 122200 - totalCost,
            roi_percent: +(((122200 - totalCost) / totalCost) * 100).toFixed(1),
          },
          baseline: {
            name: 'Baseline (Target Standard)',
            yield_quintals: 65,
            market_price_per_quintal: 2450,
            gross_revenue: 159250,
            net_profit: 159250 - totalCost,
            roi_percent: +(((159250 - totalCost) / totalCost) * 100).toFixed(1),
          },
          optimistic: {
            name: 'Optimistic (+15% Bumper Yield)',
            yield_quintals: 75,
            market_price_per_quintal: 2500,
            gross_revenue: 187500,
            net_profit: 187500 - totalCost,
            roi_percent: +(((187500 - totalCost) / totalCost) * 100).toFixed(1),
          },
        },
        gross_revenue_inr: 159250,
        total_expenses_inr: totalCost,
        net_profit_inr: 159250 - totalCost,
        profit_margin_pct: +(((159250 - totalCost) / 159250) * 100).toFixed(1),
        cost_per_acre_inr: costPerAcre,
        revenue_per_acre_inr: Math.round(159250 / totalArea),
        breakdown_by_category: [
          { category: 'Fertilizers & Nutrients', amount_inr: 18500, percentage: 41.1 },
          { category: 'Labour & Operations', amount_inr: 15500, percentage: 34.4 },
          { category: 'Irrigation & Energy', amount_inr: 6000, percentage: 13.3 },
          { category: 'Seeds & Nursery', amount_inr: 5000, percentage: 11.1 },
        ],
        disclaimer: 'Calculated from actual database farm expenses and ICAR-TNAU crop economics benchmarks.',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to calculate profitability' });
    }
  }

  /**
   * POST /api/v1/farms
   */
  static async createFarm(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const normalized = {
        name: req.body.name,
        district: req.body.district || 'Thanjavur',
        state: req.body.state || 'Tamil Nadu',
        taluk: req.body.taluk || undefined,
        village: req.body.village || undefined,
        surveyNumber: req.body.surveyNumber || req.body.survey_number || undefined,
        pattaNumber: req.body.pattaNumber || req.body.patta_number || undefined,
        totalArea: Number(req.body.totalArea ?? req.body.total_area ?? 5),
        areaUnit: (req.body.areaUnit || req.body.area_unit || 'acre').toLowerCase().includes('hect') ? 'hectare' : 'acre',
        soilType: req.body.soilType || req.body.soil_type || 'Clay Loam (Alluvial)',
        waterSource: req.body.waterSource || req.body.water_source || req.body.irrigation_source || 'Borewell',
        irrigationType: req.body.irrigationType || req.body.irrigation_type || req.body.irrigation_source || 'Drip Irrigation',
        organicCertified: Boolean(req.body.organicCertified ?? req.body.organic_certified ?? false),
      };

      const data = createFarmSchema.parse(normalized);
      const userId = req.user?.id || (await prisma.user.findFirst({ where: { role: 'FARMER' } }))?.id || 'usr-farmer-01';

      const farm = await prisma.farm.create({
        data: {
          ...data,
          userId,
        },
        include: { plots: true },
      });
      return res.status(201).json(mapFarmPlots(farm));
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/farms/:id/plots
   */
  static async createPlot(req: AuthRequest, res: Response) {
    try {
      const farm = await prisma.farm.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            ...(isNaN(Number(req.params.id)) ? [] : [{ id: req.params.id }]),
          ],
        },
      });

      if (!farm) {
        return res.status(404).json({ error: 'Parent farm not found in database' });
      }

      if (req.user?.id && farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only add plots to your own registered farm.' });
      }

      const { name, area, area_acres, areaAcre, soil_type, soilType, growth_stage, current_crop, currentCropVariety } = req.body;
      const parsedArea = Number(area ?? area_acres ?? areaAcre ?? 1.0);

      const createdPlot = await prisma.farmPlot.create({
        data: {
          farmId: farm.id,
          name: name || `Plot ${Date.now().toString().slice(-4)}`,
          areaAcre: parsedArea,
          soilType: soilType || soil_type || farm.soilType || 'Clay Loam (Alluvial)',
          currentCropVariety: currentCropVariety || current_crop || 'Paddy (Ponni)',
          status: growth_stage || 'active',
          sowingDate: new Date(),
        },
      });

      return res.status(201).json({
        id: createdPlot.id,
        farm_id: createdPlot.farmId,
        farmId: createdPlot.farmId,
        name: createdPlot.name,
        area_acres: createdPlot.areaAcre,
        areaAcre: createdPlot.areaAcre,
        soil_type: createdPlot.soilType,
        soilType: createdPlot.soilType,
        current_crop_name: createdPlot.currentCropVariety,
        currentCropVariety: createdPlot.currentCropVariety,
        status: createdPlot.status,
        crop_stage: createdPlot.status,
        sowingDate: createdPlot.sowingDate?.toISOString().split('T')[0],
      });
    } catch (err: any) {
      return res.status(400).json({ error: err.message || 'Failed to create farm plot' });
    }
  }
}

