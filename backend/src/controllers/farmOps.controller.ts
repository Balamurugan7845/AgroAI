import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { isPrivilegedRole, OwnershipVerifier, ResourceOwnershipError } from '../utils/ownership';

export class FarmOpsController {
  /**
   * GET /api/v1/farm-ops & /api/v1/farm-ops/diary
   */
  static async getActivities(req: AuthRequest, res: Response) {
    try {
      const where: any = {};
      if (req.user?.id) {
        const userFarm = await prisma.farm.findFirst({ where: { userId: req.user.id } });
        if (!userFarm) {
          return res.json([]);
        }
        where.farmId = userFarm.id;
      }

      const activities = await prisma.farmActivity.findMany({
        where,
        orderBy: { activityDate: 'desc' },
        take: 50,
      });

      const mapped = activities.map((a: any) => ({
        id: a.id,
        farm_id: a.farmId,
        plot_id: a.plotId || null,
        title: a.title,
        category: a.activityType || 'general',
        activityType: a.activityType || 'general',
        crop_name: null,
        entry_date: a.activityDate ? new Date(a.activityDate).toISOString().split('T')[0] : null,
        activity_date: a.activityDate ? new Date(a.activityDate).toISOString().split('T')[0] : null,
        hours_spent: a.labourHours ?? 0,
        labourHours: a.labourHours ?? 0,
        labour_count: 1,
        labor_count: 1,
        labor_cost: a.costInr ?? 0,
        labour_cost: a.costInr ?? 0,
        costInr: a.costInr ?? 0,
        inputs_cost: 0,
        weather_conditions: null,
        weather_condition: null,
        notes: a.description || '',
        description: a.description || '',
        status: a.status || 'COMPLETED',
        created_at: a.createdAt ? new Date(a.createdAt).toISOString() : new Date().toISOString(),
      }));

      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch farm activities from database' });
    }
  }

  /**
   * POST /api/v1/farm-ops & /api/v1/farm-ops/diary
   */
  static async createActivity(req: AuthRequest, res: Response) {
    const { farmId, title, activityType, category, description, notes, labourHours, hours_spent, costInr, labor_cost, crop_name } = req.body;

    try {
      let targetFarmId = farmId;
      if (!targetFarmId && req.user?.id) {
        const uFarm = await prisma.farm.findFirst({ where: { userId: req.user.id } });
        targetFarmId = uFarm?.id;
      }

      if (!targetFarmId) {
        return res.status(400).json({ error: 'Please register or select your farm before recording activities.' });
      }

      const parsedLabourHours = labourHours ? Number(labourHours) : (hours_spent ? Number(hours_spent) : 0);
      const parsedCostInr = costInr ? Number(costInr) : (labor_cost ? Number(labor_cost) : 0);

      const act = await prisma.farmActivity.create({
        data: {
          farmId: targetFarmId,
          title: title || 'Farm Activity',
          activityType: activityType || category || 'general',
          description: description || notes || '',
          labourHours: parsedLabourHours,
          costInr: parsedCostInr,
          status: 'COMPLETED',
        },
      });

      return res.status(201).json({
        id: act.id,
        farmId: act.farmId,
        title: act.title,
        activityType: act.activityType,
        category: act.activityType,
        crop_name: crop_name || null,
        description: act.description,
        notes: act.description,
        labourHours: act.labourHours,
        hours_spent: act.labourHours,
        costInr: act.costInr,
        labor_cost: act.costInr,
        labour_cost: act.costInr,
        inputs_cost: Number(req.body.inputs_cost) || 0,
        weather_condition: req.body.weather_condition || null,
        weather_conditions: req.body.weather_conditions || null,
        entry_date: act.createdAt.toISOString().split('T')[0],
        activity_date: act.createdAt.toISOString().split('T')[0],
        status: act.status,
        created_at: act.createdAt.toISOString(),
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create farm activity in database' });
    }
  }

  /**
   * PATCH /api/v1/farm-ops/:id
   */
  static async updateActivity(req: AuthRequest, res: Response) {
    const { status } = req.body;
    const { id } = req.params;
    try {
      const existing = await prisma.farmActivity.findFirst({
        where: {
          OR: [
            { id },
            ...(isNaN(Number(id)) ? [] : [{ id }]),
          ],
        },
        include: { farm: true },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Activity not found in database' });
      }

      if (req.user?.id && existing.farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only update activities for your own farm.' });
      }

      const updated = await prisma.farmActivity.update({
        where: { id: existing.id },
        data: {
          status: status === 'COMPLETED' || status === 'completed' ? 'COMPLETED' : 'IN_PROGRESS',
          completedAt: status === 'COMPLETED' || status === 'completed' ? new Date() : null,
        },
      });
      return res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to update activity in database' });
    }
  }

  /**
   * DELETE /api/v1/farm-ops/:id
   */
  static async deleteActivity(req: AuthRequest, res: Response) {
    const { id } = req.params;
    try {
      const existing = await prisma.farmActivity.findFirst({
        where: {
          OR: [
            { id },
            ...(isNaN(Number(id)) ? [] : [{ id }]),
          ],
        },
        include: { farm: true },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Activity not found in database' });
      }

      if (req.user?.id && existing.farm.userId !== req.user.id && !isPrivilegedRole(req.user?.role)) {
        return res.status(403).json({ error: 'Forbidden: You can only delete activities from your own farm.' });
      }

      await prisma.farmActivity.delete({
        where: { id: existing.id },
      });
      return res.json({ success: true, message: 'Activity removed successfully from database' });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to delete activity from database' });
    }
  }

  /**
   * GET /api/v1/farm-ops/expenses
   */
  static async getExpenses(req: AuthRequest, res: Response) {
    try {
      const where: any = {};
      if (req.user?.id && !isPrivilegedRole(req.user?.role)) {
        const userFarms = await prisma.farm.findMany({
          where: { userId: req.user.id },
          select: { id: true },
        });
        where.farmId = { in: userFarms.map((f) => f.id) };
      }

      const expenses = await prisma.expense.findMany({
        where,
        take: 100,
        orderBy: { expenseDate: 'desc' },
      });

      const mapped = expenses.map((e: any) => ({
        id: e.id,
        farm_id: e.farmId,
        category: e.category,
        category_name: e.category,
        description: e.notes || 'Farm expense',
        amount: Number(e.amountInr ?? 0),
        amount_inr: Number(e.amountInr ?? 0),
        costInr: Number(e.amountInr ?? 0),
        expense_date: e.expenseDate ? new Date(e.expenseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        vendor: e.vendorName || (e.paymentMode ? `Payment via ${e.paymentMode}` : null),
        receipt_url: null,
        created_at: e.createdAt ? new Date(e.createdAt).toISOString() : new Date().toISOString(),
      }));
      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch expenses from database' });
    }
  }

  /**
   * POST /api/v1/farm-ops/expenses
   */
  static async createExpense(req: AuthRequest, res: Response) {
    const { farm_id, farmId, category, description, notes, amount, amount_inr, costInr, vendor, expense_date } = req.body;
    const parsedAmount = Number(amount ?? amount_inr ?? costInr ?? 0);

    try {
      let targetFarmId = farm_id || farmId;
      if (!targetFarmId && req.user?.id) {
        const uFarm = await prisma.farm.findFirst({ where: { userId: req.user.id } });
        targetFarmId = uFarm?.id;
      }
      if (!targetFarmId) {
        const anyFarm = await prisma.farm.findFirst();
        targetFarmId = anyFarm?.id;
      }
      if (!targetFarmId) {
        return res.status(400).json({ error: 'No active farm exists in database. Please create a farm first.' });
      }

      const created = await prisma.expense.create({
        data: {
          farmId: targetFarmId,
          category: category || 'General Cultivation',
          notes: description || notes || 'Farm expense',
          amountInr: parsedAmount,
          vendorName: vendor || null,
          expenseDate: expense_date ? new Date(expense_date) : new Date(),
        },
      });

      res.status(201).json({
        id: created.id,
        farm_id: created.farmId,
        category: created.category,
        category_name: created.category,
        description: created.notes,
        amount: created.amountInr,
        amount_inr: created.amountInr,
        costInr: created.amountInr,
        vendor: created.vendorName,
        expense_date: created.expenseDate.toISOString().split('T')[0],
        receipt_url: null,
        created_at: created.createdAt.toISOString(),
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create expense in database' });
    }
  }

  /**
   * DELETE /api/v1/farm-ops/expenses/:id
   */
  static async deleteExpense(req: Request, res: Response) {
    const { id } = req.params;
    try {
      const existing = await prisma.expense.findFirst({
        where: {
          OR: [
            { id },
            ...(isNaN(Number(id)) ? [] : [{ id }]),
          ],
        },
      });

      if (existing) {
        await prisma.expense.delete({
          where: { id: existing.id },
        });
        return res.json({ success: true, message: 'Expense deleted successfully from database' });
      }

      res.status(404).json({ error: 'Expense not found in database' });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to delete expense from database' });
    }
  }

  /**
   * GET /api/v1/harvest
   */
  static async getHarvestRecords(req: AuthRequest, res: Response) {
    try {
      const farms = await prisma.farm.findMany({
        where: { userId: req.user!.id },
        select: { id: true, name: true },
      });
      if (farms.length === 0) return res.json([]);

      const farmIds = farms.map((f) => f.id);
      const farmNameById = new Map(farms.map((f) => [f.id, f.name]));

      const records = await prisma.harvestRecord.findMany({
        where: { farmId: { in: farmIds } },
        orderBy: { harvestDate: 'desc' },
        take: 50,
      });

      return res.json(
        records.map((r) => ({
          ...r,
          farmName: farmNameById.get(r.farmId) || 'Farm',
        }))
      );
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to load harvest records' });
    }
  }

  /**
   * POST /api/v1/harvest
   */
  static async createHarvestRecord(req: AuthRequest, res: Response) {
    try {
      const { farmId, cropName, yieldKg, marketPricePerKg, qualityGrade, buyerName, harvestDate } = req.body;
      if (!farmId || !cropName || !yieldKg || Number(yieldKg) <= 0) {
        return res.status(400).json({ error: 'farmId, cropName, and positive yieldKg are required.' });
      }

      await OwnershipVerifier.verifyFarmOwnership(req, String(farmId));

      const qtyKg = Number(yieldKg);
      const pricePerKg = marketPricePerKg !== undefined && marketPricePerKg !== '' ? Number(marketPricePerKg) : null;
      const totalRevenueInr = pricePerKg !== null ? Math.round(qtyKg * pricePerKg * 100) / 100 : null;

      const created = await prisma.harvestRecord.create({
        data: {
          farmId: String(farmId),
          cropName: String(cropName).trim(),
          yieldKg: qtyKg,
          marketPricePerKg: pricePerKg,
          totalRevenueInr,
          qualityGrade: qualityGrade ? String(qualityGrade).trim() : null,
          buyerName: buyerName ? String(buyerName).trim() : null,
          harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
        },
      });

      return res.status(201).json(created);
    } catch (err: any) {
      if (err instanceof ResourceOwnershipError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return res.status(400).json({ error: err.message || 'Failed to save harvest record' });
    }
  }

  /**
   * DELETE /api/v1/harvest/:id
   */
  static async deleteHarvestRecord(req: AuthRequest, res: Response) {
    try {
      const existing = await prisma.harvestRecord.findUnique({ where: { id: req.params.id } });
      if (!existing) {
        return res.status(404).json({ error: 'Harvest record not found' });
      }
      await OwnershipVerifier.verifyFarmOwnership(req, existing.farmId);

      await prisma.harvestRecord.delete({ where: { id: existing.id } });
      return res.json({ deleted: true, id: existing.id });
    } catch (err: any) {
      if (err instanceof ResourceOwnershipError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return res.status(400).json({ error: err.message || 'Failed to delete harvest record' });
    }
  }
}
