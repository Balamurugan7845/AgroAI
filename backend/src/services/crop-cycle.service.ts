import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export interface CreateCropCycleInput {
  farmId: string;
  plotId: string;
  cropId?: string;
  cropName: string;
  cropVariety?: string;
  season: string; // Kuruvai, Samba, Thaladi, Navarai, Kharif, Rabi, Summer
  cropYear?: string;
  sowingDate: string | Date;
  expectedHarvestDate?: string | Date;
  cultivatedArea: number;
  areaUnit?: string; // acre, hectare, cent, sqft
  currentGrowthStage?: string;
  plannedBudgetInr?: number;
  targetYieldKg?: number;
  notes?: string;
}

export interface CreateCropActivityInput {
  cropCycleId: string;
  plotId?: string;
  activityType: string;
  title: string;
  description?: string;
  scheduledDate: string | Date;
  completedDate?: string | Date;
  status?: string;
  labourHours?: number;
  labourCostInr?: number;
  materialCostInr?: number;
  notes?: string;
}

export class CropCycleService {
  /**
   * Normalize any agricultural land area unit to Acres internally
   */
  static normalizeAreaToAcres(area: number, unit: string = 'acre'): number {
    const u = unit.toLowerCase().trim();
    if (u === 'hectare' || u === 'ha' || u === 'hectares') {
      return Number((area * 2.47105).toFixed(4));
    }
    if (u === 'cent' || u === 'cents') {
      return Number((area * 0.01).toFixed(4));
    }
    if (u === 'sqft' || u === 'square_feet' || u === 'sq_ft') {
      return Number((area / 43560).toFixed(6));
    }
    return Number(area.toFixed(4));
  }

  /**
   * Convert normalized Acres to any specified display unit
   */
  static convertAcresToUnit(acres: number, targetUnit: string = 'acre'): number {
    const u = targetUnit.toLowerCase().trim();
    if (u === 'hectare' || u === 'ha' || u === 'hectares') {
      return Number((acres / 2.47105).toFixed(4));
    }
    if (u === 'cent' || u === 'cents') {
      return Number((acres * 100).toFixed(2));
    }
    if (u === 'sqft' || u === 'square_feet' || u === 'sq_ft') {
      return Number((acres * 43560).toFixed(1));
    }
    return Number(acres.toFixed(4));
  }

  /**
   * Create a new plot crop cycle
   */
  static async createCropCycle(input: CreateCropCycleInput) {
    const normalizedAreaAcre = this.normalizeAreaToAcres(
      input.cultivatedArea,
      input.areaUnit || 'acre'
    );

    const year = input.cropYear || `${new Date().getFullYear()}`;

    const cycle = await prisma.cropCycle.create({
      data: {
        farmId: input.farmId,
        plotId: input.plotId,
        cropId: input.cropId,
        cropName: input.cropName,
        cropVariety: input.cropVariety,
        season: input.season,
        cropYear: year,
        sowingDate: new Date(input.sowingDate),
        expectedHarvestDate: input.expectedHarvestDate ? new Date(input.expectedHarvestDate) : null,
        cultivatedArea: input.cultivatedArea,
        areaUnit: input.areaUnit || 'acre',
        normalizedAreaAcre,
        currentGrowthStage: input.currentGrowthStage || 'Sowing / Nursery',
        plannedBudgetInr: input.plannedBudgetInr || 0,
        targetYieldKg: input.targetYieldKg || null,
        notes: input.notes,
        status: 'ACTIVE',
      },
      include: {
        plot: true,
        farm: { select: { name: true, district: true } },
      },
    });

    // Auto-create initial Sowing activity in timeline
    await prisma.cropActivity.create({
      data: {
        cropCycleId: cycle.id,
        plotId: cycle.plotId,
        activityType: 'SOWING',
        title: `Sowing of ${cycle.cropName}`,
        description: `Commenced ${cycle.season} cultivation on ${input.cultivatedArea} ${input.areaUnit || 'acre'}.`,
        scheduledDate: new Date(input.sowingDate),
        completedDate: new Date(input.sowingDate),
        status: 'COMPLETED',
      },
    });

    logger.info(`[CropCycleService] Created crop cycle ${cycle.id} for ${cycle.cropName} on plot ${cycle.plotId}`);
    return cycle;
  }

  /**
   * Get all crop cycles for a farm
   */
  static async getCropCyclesByFarm(farmId: string, status?: string) {
    return prisma.cropCycle.findMany({
      where: {
        farmId,
        ...(status ? { status } : {}),
      },
      include: {
        plot: { select: { id: true, name: true, areaAcre: true, soilType: true } },
        activities: { orderBy: { scheduledDate: 'asc' }, take: 10 },
        fertilizerApplications: { orderBy: { applicationDate: 'desc' }, take: 5 },
        budgets: { take: 1 },
        profitEstimates: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { sowingDate: 'desc' },
    });
  }

  /**
   * Get single crop cycle by ID with rich relationships
   */
  static async getCropCycleById(id: string) {
    return prisma.cropCycle.findUnique({
      where: { id },
      include: {
        plot: true,
        farm: true,
        activities: { orderBy: { scheduledDate: 'asc' } },
        fertilizerApplications: {
          include: { product: true },
          orderBy: { applicationDate: 'desc' },
        },
        farmExpenses: { orderBy: { expenseDate: 'desc' } },
        budgets: true,
        profitEstimates: { orderBy: { createdAt: 'desc' } },
        sales: { orderBy: { saleDate: 'desc' } },
      },
    });
  }

  /**
   * Update crop growth stage and cultivation status
   */
  static async updateCropCycleStage(
    id: string,
    currentGrowthStage: string,
    status?: string,
    actualHarvestDate?: Date,
    actualYieldKg?: number
  ) {
    return prisma.cropCycle.update({
      where: { id },
      data: {
        currentGrowthStage,
        ...(status ? { status } : {}),
        ...(actualHarvestDate ? { actualHarvestDate } : {}),
        ...(actualYieldKg ? { actualYieldKg } : {}),
      },
    });
  }

  /**
   * Add cultivation timeline activity
   */
  static async addCropActivity(input: CreateCropActivityInput) {
    const totalCost = (input.labourCostInr || 0) + (input.materialCostInr || 0);

    const activity = await prisma.cropActivity.create({
      data: {
        cropCycleId: input.cropCycleId,
        plotId: input.plotId,
        activityType: input.activityType.toUpperCase(),
        title: input.title,
        description: input.description,
        scheduledDate: new Date(input.scheduledDate),
        completedDate: input.completedDate ? new Date(input.completedDate) : null,
        status: input.status || 'PENDING',
        labourHours: input.labourHours || 0,
        labourCostInr: input.labourCostInr || 0,
        materialCostInr: input.materialCostInr || 0,
        totalCostInr: totalCost,
        notes: input.notes,
      },
    });

    // If cost incurred, auto-record into FarmExpense
    if (totalCost > 0) {
      const cycle = await prisma.cropCycle.findUnique({ where: { id: input.cropCycleId } });
      if (cycle) {
        await prisma.farmExpense.create({
          data: {
            farmId: cycle.farmId,
            plotId: cycle.plotId,
            cropCycleId: cycle.id,
            category: this.mapActivityToExpenseCategory(input.activityType),
            expenseDate: input.completedDate ? new Date(input.completedDate) : new Date(input.scheduledDate),
            amountInr: totalCost,
            description: `Activity Cost: ${input.title}`,
          },
        });
      }
    }

    return activity;
  }

  /**
   * Map activity types to standard 15 expense categories
   */
  private static mapActivityToExpenseCategory(activityType: string): string {
    const a = activityType.toUpperCase();
    if (a.includes('LAND') || a.includes('PLOUGH')) return 'LAND_PREPARATION';
    if (a.includes('SEED_TREAT')) return 'SEED_TREATMENT';
    if (a.includes('SEED') || a.includes('SOWING')) return 'SEEDS';
    if (a.includes('FERTILIZER')) return 'FERTILIZERS';
    if (a.includes('PESTICIDE') || a.includes('SPRAY')) return 'PESTICIDES';
    if (a.includes('WEED') || a.includes('HERBICIDE')) return 'HERBICIDES';
    if (a.includes('IRRIGATION') || a.includes('WATER')) return 'IRRIGATION';
    if (a.includes('HARVEST')) return 'LABOUR';
    return 'LABOUR';
  }
}
