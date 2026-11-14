import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export const EXPENSE_CATEGORIES = [
  'LAND_PREPARATION',
  'SEEDS',
  'SEED_TREATMENT',
  'FERTILIZERS',
  'PESTICIDES',
  'HERBICIDES',
  'LABOUR',
  'IRRIGATION',
  'ELECTRICITY',
  'FUEL',
  'MACHINERY_RENTAL',
  'TRANSPORTATION',
  'PACKAGING',
  'STORAGE',
  'MISCELLANEOUS',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface CreateExpenseDto {
  farmId: string;
  plotId?: string;
  cropCycleId?: string;
  category: string;
  expenseDate?: string | Date;
  amountInr: number;
  quantity?: number;
  unit?: string;
  unitPriceInr?: number;
  vendorName?: string;
  receiptUrl?: string;
  paymentMethod?: string;
  description?: string;
  isFertilizerInventoryPurchase?: boolean;
  isConsumedInCropCycle?: boolean;
}

export class CropExpenseService {
  /**
   * Record a new farm / crop expense
   */
  static async recordExpense(dto: CreateExpenseDto) {
    const isConsumed = dto.isConsumedInCropCycle !== undefined ? dto.isConsumedInCropCycle : true;

    const expense = await prisma.farmExpense.create({
      data: {
        farmId: dto.farmId,
        plotId: dto.plotId,
        cropCycleId: dto.cropCycleId,
        category: dto.category.toUpperCase(),
        expenseDate: dto.expenseDate ? new Date(dto.expenseDate) : new Date(),
        amountInr: dto.amountInr,
        quantity: dto.quantity,
        unit: dto.unit,
        unitPriceInr: dto.unitPriceInr,
        vendorName: dto.vendorName,
        receiptUrl: dto.receiptUrl,
        paymentMethod: dto.paymentMethod || 'CASH',
        description: dto.description,
        isFertilizerInventoryPurchase: Boolean(dto.isFertilizerInventoryPurchase),
        isConsumedInCropCycle: isConsumed,
      },
    });

    // If linked to an active crop cycle and consumed, update actualSpentInr
    if (dto.cropCycleId && isConsumed) {
      await prisma.cropCycle.update({
        where: { id: dto.cropCycleId },
        data: {
          actualSpentInr: { increment: dto.amountInr },
        },
      });
    }

    return expense;
  }

  /**
   * Get filtered expense list with pagination
   */
  static async getExpenses(filter: {
    farmId: string;
    cropCycleId?: string;
    plotId?: string;
    category?: string;
    startDate?: string;
    endDate?: string;
  }) {
    return prisma.farmExpense.findMany({
      where: {
        farmId: filter.farmId,
        ...(filter.cropCycleId ? { cropCycleId: filter.cropCycleId } : {}),
        ...(filter.plotId ? { plotId: filter.plotId } : {}),
        ...(filter.category && filter.category !== 'ALL'
          ? { category: filter.category.toUpperCase() }
          : {}),
        ...(filter.startDate || filter.endDate
          ? {
              expenseDate: {
                ...(filter.startDate ? { gte: new Date(filter.startDate) } : {}),
                ...(filter.endDate ? { lte: new Date(filter.endDate) } : {}),
              },
            }
          : {}),
      },
      include: {
        cropCycle: { select: { id: true, cropName: true, season: true, cropYear: true } },
        plot: { select: { id: true, name: true } },
      },
      orderBy: { expenseDate: 'desc' },
    });
  }

  /**
   * Category-wise expense breakdown for a farm or specific crop cycle
   * Prevents double-counting inventory purchases!
   */
  static async getCategoryWiseBreakdown(farmId: string, cropCycleId?: string) {
    const expenses = await prisma.farmExpense.findMany({
      where: {
        farmId,
        ...(cropCycleId ? { cropCycleId } : {}),
        isFertilizerInventoryPurchase: false, // exclude non-consumed inventory stocks
      },
    });

    const categoryTotals: Record<string, number> = {};
    for (const cat of EXPENSE_CATEGORIES) {
      categoryTotals[cat] = 0;
    }

    let totalSpentInr = 0;

    for (const exp of expenses) {
      const cat = exp.category.toUpperCase();
      categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amountInr;
      totalSpentInr += exp.amountInr;
    }

    const breakdown = Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amountInr: Number(amount.toFixed(2)),
      percentage: totalSpentInr > 0 ? Number(((amount / totalSpentInr) * 100).toFixed(1)) : 0,
    }));

    return {
      totalSpentInr: Number(totalSpentInr.toFixed(2)),
      breakdown: breakdown.sort((a, b) => b.amountInr - a.amountInr),
    };
  }

  /**
   * Monthly expense timeline for financial year reporting
   */
  static async getMonthlyExpenseReport(farmId: string, year = new Date().getFullYear()) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const expenses = await prisma.farmExpense.findMany({
      where: {
        farmId,
        isFertilizerInventoryPurchase: false,
        expenseDate: { gte: startDate, lte: endDate },
      },
      select: { expenseDate: true, amountInr: true, category: true },
    });

    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const monthlyData = months.map((monthName, idx) => ({
      month: monthName,
      monthIndex: idx,
      totalInr: 0,
      fertilizerInr: 0,
      labourInr: 0,
      seedsInr: 0,
      otherInr: 0,
    }));

    for (const exp of expenses) {
      const mIdx = new Date(exp.expenseDate).getMonth();
      monthlyData[mIdx].totalInr += exp.amountInr;
      if (exp.category === 'FERTILIZERS') monthlyData[mIdx].fertilizerInr += exp.amountInr;
      else if (exp.category === 'LABOUR') monthlyData[mIdx].labourInr += exp.amountInr;
      else if (exp.category === 'SEEDS') monthlyData[mIdx].seedsInr += exp.amountInr;
      else monthlyData[mIdx].otherInr += exp.amountInr;
    }

    return monthlyData;
  }
}
