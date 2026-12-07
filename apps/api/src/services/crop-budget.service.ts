import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export interface SetCropBudgetDto {
  farmId: string;
  cropCycleId: string;
  allocatedLandPrepInr?: number;
  allocatedSeedsInr?: number;
  allocatedFertilizersInr?: number;
  allocatedPesticidesInr?: number;
  allocatedLabourInr?: number;
  allocatedIrrigationInr?: number;
  allocatedMachineryInr?: number;
  allocatedHarvestInr?: number;
  allocatedTransportInr?: number;
  allocatedOtherInr?: number;
  notes?: string;
}

export class CropBudgetService {
  /**
   * Set or update planned budget allocations for a crop cycle
   */
  static async setCropBudget(dto: SetCropBudgetDto) {
    const cycle = await prisma.cropCycle.findUnique({
      where: { id: dto.cropCycleId },
    });
    if (!cycle) {
      throw new Error(`Crop cycle ${dto.cropCycleId} not found.`);
    }

    const totalPlanned =
      (dto.allocatedLandPrepInr || 0) +
      (dto.allocatedSeedsInr || 0) +
      (dto.allocatedFertilizersInr || 0) +
      (dto.allocatedPesticidesInr || 0) +
      (dto.allocatedLabourInr || 0) +
      (dto.allocatedIrrigationInr || 0) +
      (dto.allocatedMachineryInr || 0) +
      (dto.allocatedHarvestInr || 0) +
      (dto.allocatedTransportInr || 0) +
      (dto.allocatedOtherInr || 0);

    const existing = await prisma.cropBudget.findFirst({
      where: { cropCycleId: dto.cropCycleId },
    });

    // Calculate spent to date from actual expenses
    const expenses = await prisma.farmExpense.findMany({
      where: {
        cropCycleId: dto.cropCycleId,
        isFertilizerInventoryPurchase: false,
      },
    });

    const spentToDate = expenses.reduce((acc, e) => acc + e.amountInr, 0);
    const remaining = totalPlanned - spentToDate;
    const isOver = spentToDate > totalPlanned && totalPlanned > 0;
    const overrunPct = isOver ? Number((((spentToDate - totalPlanned) / totalPlanned) * 100).toFixed(1)) : 0;

    let budget;
    if (existing) {
      budget = await prisma.cropBudget.update({
        where: { id: existing.id },
        data: {
          allocatedLandPrepInr: dto.allocatedLandPrepInr ?? existing.allocatedLandPrepInr,
          allocatedSeedsInr: dto.allocatedSeedsInr ?? existing.allocatedSeedsInr,
          allocatedFertilizersInr: dto.allocatedFertilizersInr ?? existing.allocatedFertilizersInr,
          allocatedPesticidesInr: dto.allocatedPesticidesInr ?? existing.allocatedPesticidesInr,
          allocatedLabourInr: dto.allocatedLabourInr ?? existing.allocatedLabourInr,
          allocatedIrrigationInr: dto.allocatedIrrigationInr ?? existing.allocatedIrrigationInr,
          allocatedMachineryInr: dto.allocatedMachineryInr ?? existing.allocatedMachineryInr,
          allocatedHarvestInr: dto.allocatedHarvestInr ?? existing.allocatedHarvestInr,
          allocatedTransportInr: dto.allocatedTransportInr ?? existing.allocatedTransportInr,
          allocatedOtherInr: dto.allocatedOtherInr ?? existing.allocatedOtherInr,
          totalPlannedBudgetInr: totalPlanned,
          spentToDateInr: spentToDate,
          remainingBudgetInr: remaining,
          isOverBudget: isOver,
          overrunPercentage: overrunPct,
          notes: dto.notes ?? existing.notes,
        },
      });
    } else {
      budget = await prisma.cropBudget.create({
        data: {
          farmId: dto.farmId,
          cropCycleId: dto.cropCycleId,
          cropName: cycle.cropName,
          season: cycle.season,
          allocatedLandPrepInr: dto.allocatedLandPrepInr || 0,
          allocatedSeedsInr: dto.allocatedSeedsInr || 0,
          allocatedFertilizersInr: dto.allocatedFertilizersInr || 0,
          allocatedPesticidesInr: dto.allocatedPesticidesInr || 0,
          allocatedLabourInr: dto.allocatedLabourInr || 0,
          allocatedIrrigationInr: dto.allocatedIrrigationInr || 0,
          allocatedMachineryInr: dto.allocatedMachineryInr || 0,
          allocatedHarvestInr: dto.allocatedHarvestInr || 0,
          allocatedTransportInr: dto.allocatedTransportInr || 0,
          allocatedOtherInr: dto.allocatedOtherInr || 0,
          totalPlannedBudgetInr: totalPlanned,
          spentToDateInr: spentToDate,
          remainingBudgetInr: remaining,
          isOverBudget: isOver,
          overrunPercentage: overrunPct,
          notes: dto.notes,
        },
      });
    }

    // Update crop cycle planned budget
    await prisma.cropCycle.update({
      where: { id: dto.cropCycleId },
      data: { plannedBudgetInr: totalPlanned },
    });

    return budget;
  }

  /**
   * Get detailed budget vs actual variance analysis
   */
  static async getBudgetVariance(cropCycleId: string) {
    const budget = await prisma.cropBudget.findFirst({
      where: { cropCycleId },
      include: { cropCycle: true },
    });

    if (!budget) {
      return null;
    }

    const expenses = await prisma.farmExpense.findMany({
      where: {
        cropCycleId,
        isFertilizerInventoryPurchase: false,
      },
    });

    const actualsByCategory: Record<string, number> = {};
    for (const exp of expenses) {
      const c = exp.category.toUpperCase();
      actualsByCategory[c] = (actualsByCategory[c] || 0) + exp.amountInr;
    }

    const categories = [
      {
        name: 'Land Preparation',
        category: 'LAND_PREPARATION',
        allocatedInr: budget.allocatedLandPrepInr,
        spentInr: actualsByCategory['LAND_PREPARATION'] || 0,
      },
      {
        name: 'Seeds & Seed Treatment',
        category: 'SEEDS',
        allocatedInr: budget.allocatedSeedsInr,
        spentInr: (actualsByCategory['SEEDS'] || 0) + (actualsByCategory['SEED_TREATMENT'] || 0),
      },
      {
        name: 'Fertilizers & Nutrients',
        category: 'FERTILIZERS',
        allocatedInr: budget.allocatedFertilizersInr,
        spentInr: actualsByCategory['FERTILIZERS'] || 0,
      },
      {
        name: 'Crop Protection (Pesticides)',
        category: 'PESTICIDES',
        allocatedInr: budget.allocatedPesticidesInr,
        spentInr: (actualsByCategory['PESTICIDES'] || 0) + (actualsByCategory['HERBICIDES'] || 0),
      },
      {
        name: 'Labour Operations',
        category: 'LABOUR',
        allocatedInr: budget.allocatedLabourInr,
        spentInr: actualsByCategory['LABOUR'] || 0,
      },
      {
        name: 'Irrigation & Electricity',
        category: 'IRRIGATION',
        allocatedInr: budget.allocatedIrrigationInr,
        spentInr: (actualsByCategory['IRRIGATION'] || 0) + (actualsByCategory['ELECTRICITY'] || 0),
      },
      {
        name: 'Machinery & Fuel',
        category: 'MACHINERY_RENTAL',
        allocatedInr: budget.allocatedMachineryInr,
        spentInr: (actualsByCategory['MACHINERY_RENTAL'] || 0) + (actualsByCategory['FUEL'] || 0),
      },
      {
        name: 'Harvesting & Handling',
        category: 'HARVEST',
        allocatedInr: budget.allocatedHarvestInr,
        spentInr: actualsByCategory['HARVEST'] || 0,
      },
      {
        name: 'Transportation & Storage',
        category: 'TRANSPORTATION',
        allocatedInr: budget.allocatedTransportInr,
        spentInr: (actualsByCategory['TRANSPORTATION'] || 0) + (actualsByCategory['STORAGE'] || 0) + (actualsByCategory['PACKAGING'] || 0),
      },
      {
        name: 'Miscellaneous Expenses',
        category: 'MISCELLANEOUS',
        allocatedInr: budget.allocatedOtherInr,
        spentInr: actualsByCategory['MISCELLANEOUS'] || 0,
      },
    ].map((cat) => {
      const variance = cat.allocatedInr - cat.spentInr;
      const pctUsed = cat.allocatedInr > 0 ? Number(((cat.spentInr / cat.allocatedInr) * 100).toFixed(1)) : 0;
      return {
        ...cat,
        varianceInr: Number(variance.toFixed(2)),
        pctUsed,
        isOver: cat.spentInr > cat.allocatedInr && cat.allocatedInr > 0,
      };
    });

    const totalSpent = categories.reduce((sum, c) => sum + c.spentInr, 0);
    const totalPlanned = budget.totalPlannedBudgetInr;
    const remaining = totalPlanned - totalSpent;
    const isOver = totalSpent > totalPlanned && totalPlanned > 0;

    return {
      cropCycleId,
      cropName: budget.cropName,
      season: budget.season,
      totalPlannedBudgetInr: totalPlanned,
      totalSpentInr: totalSpent,
      remainingBudgetInr: remaining,
      isOverBudget: isOver,
      overrunPercentage: isOver ? Number((((totalSpent - totalPlanned) / totalPlanned) * 100).toFixed(1)) : 0,
      categories,
    };
  }
}
