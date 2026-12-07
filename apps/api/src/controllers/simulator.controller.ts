import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export async function computeSimulation(params: any) {
  const {
    base_crop = 'Paddy',
    alternative_crop = 'Finger Millet (Ragi)',
    land_area_acres = 2.5,
    water_availability_pct = -30,
    fertilizer_cost_multiplier = 1.25,
    climate_temp_delta = 2.0,
  } = params;

  const acres = Number(land_area_acres) || 2.5;
  const waterPct = Number(water_availability_pct) || 0;
  const fertMult = Number(fertilizer_cost_multiplier) || 1.0;
  const tempDelta = Number(climate_temp_delta) || 0;

  const totalCropsCount = await prisma.crop.count();
  if (totalCropsCount === 0) {
    return {
      base_crop,
      alternative_crop,
      land_area_acres: acres,
      water_availability_pct: waterPct,
      fertilizer_cost_multiplier: fertMult,
      climate_temp_delta: tempDelta,
      baseline_scenario: null,
      simulated_stress_scenario: null,
      alternative_crop_scenario: null,
      yield_loss_pct: 0,
      profit_loss_pct: 0,
      recommended_adaptations: [],
      message: 'No crop records found in database. Please seed or register crops to run simulations.',
    };
  }

  // Retrieve agronomic baselines directly from database
  const [dbBaseCrop, dbAltCrop, dbBasePrice, dbAltPrice] = await Promise.all([
    prisma.crop.findFirst({
      where: {
        OR: [
          { nameEn: { contains: base_crop, mode: 'insensitive' } },
          { nameTa: { contains: base_crop, mode: 'insensitive' } },
        ],
      },
    }),
    prisma.crop.findFirst({
      where: {
        OR: [
          { nameEn: { contains: alternative_crop, mode: 'insensitive' } },
          { nameTa: { contains: alternative_crop, mode: 'insensitive' } },
        ],
      },
    }),
    prisma.marketPrice.findFirst({
      where: { commodity: { contains: base_crop, mode: 'insensitive' } },
      orderBy: { marketDate: 'desc' },
    }),
    prisma.marketPrice.findFirst({
      where: { commodity: { contains: alternative_crop, mode: 'insensitive' } },
      orderBy: { marketDate: 'desc' },
    }),
  ]);

  const baseYieldPerAcre = dbBaseCrop?.averageYieldPerAcreKg ? dbBaseCrop.averageYieldPerAcreKg / 100 : 25.0;
  const baseWaterPerAcre = dbBaseCrop?.waterRequirementMm ? dbBaseCrop.waterRequirementMm * 3.5 : 3800;
  const basePricePerQuintal = dbBasePrice?.modalPricePerQuintal || 2450;
  const baseCostPerAcre = Math.round(baseYieldPerAcre * basePricePerQuintal * 0.42);

  // 1. Baseline Scenario
  const baseYield = Math.round(baseYieldPerAcre * acres * 10) / 10;
  const baseWater = Math.round(baseWaterPerAcre * acres);
  const baseCost = Math.round(baseCostPerAcre * acres);
  const baseGrossRev = Math.round(baseYield * basePricePerQuintal);
  const baseNetProfit = baseGrossRev - baseCost;

  const baselineScenario = {
    crop_name: dbBaseCrop?.nameEn || base_crop,
    expected_yield_quintals: baseYield,
    water_demand_m3: baseWater,
    production_cost_inr: baseCost,
    gross_revenue_inr: baseGrossRev,
    net_profit_inr: baseNetProfit,
    profit_margin_pct: Math.round((baseNetProfit / Math.max(1, baseGrossRev)) * 1000) / 10,
    water_use_efficiency_kg_per_m3: Math.round((baseYield * 100 / Math.max(1, baseWater)) * 100) / 100,
    climate_resilience_score: 65,
  };

  // 2. Stress Scenario Calculations
  const waterYieldPenalty = Math.max(0, -waterPct * 0.8) / 100;
  const heatYieldPenalty = (tempDelta * 0.045);
  const totalYieldLossPct = Math.min(0.65, waterYieldPenalty + heatYieldPenalty);

  const stressYield = Math.round(baseYield * (1 - totalYieldLossPct) * 10) / 10;
  const stressWater = Math.round(baseWater * (1 + waterPct / 100));
  const stressCost = Math.round(baseCost * (0.85 + 0.15 * fertMult));
  const stressGrossRev = Math.round(stressYield * basePricePerQuintal);
  const stressNetProfit = stressGrossRev - stressCost;

  const stressScenario = {
    crop_name: `${dbBaseCrop?.nameEn || base_crop} (Under Stress)`,
    expected_yield_quintals: stressYield,
    water_demand_m3: stressWater,
    production_cost_inr: stressCost,
    gross_revenue_inr: stressGrossRev,
    net_profit_inr: stressNetProfit,
    profit_margin_pct: Math.round((stressNetProfit / Math.max(1, stressGrossRev)) * 1000) / 10,
    water_use_efficiency_kg_per_m3: Math.round((stressYield * 100 / Math.max(1, stressWater)) * 100) / 100,
    climate_resilience_score: Math.max(15, Math.round(65 * (1 - totalYieldLossPct))),
  };

  // 3. Resilient Alternative Crop Scenario from Database
  const altCropName = dbAltCrop?.nameEn || alternative_crop || 'Finger Millet (Ragi)';
  const altYieldPerAcre = dbAltCrop?.averageYieldPerAcreKg ? dbAltCrop.averageYieldPerAcreKg / 100 : 16.5;
  const altWaterPerAcre = dbAltCrop?.waterRequirementMm ? dbAltCrop.waterRequirementMm * 3.5 : 1600;
  const altPricePerQuintal = dbAltPrice?.modalPricePerQuintal || 4200;
  const altCostPerAcre = Math.round(altYieldPerAcre * altPricePerQuintal * 0.35);

  const altYield = Math.round(altYieldPerAcre * acres * 10) / 10;
  const altWater = Math.round(altWaterPerAcre * acres);
  const altCost = Math.round(altCostPerAcre * acres);
  const altGrossRev = Math.round(altYield * altPricePerQuintal);
  const altNetProfit = altGrossRev - altCost;

  const alternativeScenario = {
    crop_name: altCropName,
    expected_yield_quintals: altYield,
    water_demand_m3: altWater,
    production_cost_inr: altCost,
    gross_revenue_inr: altGrossRev,
    net_profit_inr: altNetProfit,
    profit_margin_pct: Math.round((altNetProfit / Math.max(1, altGrossRev)) * 1000) / 10,
    water_use_efficiency_kg_per_m3: Math.round((altYield * 100 / Math.max(1, altWater)) * 100) / 100,
    climate_resilience_score: 90,
  };

  const yieldLossPct = Math.round(((baseYield - stressYield) / Math.max(1, baseYield)) * 1000) / 10;
  const profitLossPct = Math.round(((baseNetProfit - stressNetProfit) / Math.max(1, baseNetProfit)) * 1000) / 10;

  return {
    base_crop: dbBaseCrop?.nameEn || base_crop,
    alternative_crop: altCropName,
    land_area_acres: acres,
    water_availability_pct: waterPct,
    fertilizer_cost_multiplier: fertMult,
    climate_temp_delta: tempDelta,
    baseline_scenario: baselineScenario,
    simulated_stress_scenario: stressScenario,
    alternative_crop_scenario: alternativeScenario,
    yield_loss_pct: yieldLossPct,
    profit_loss_pct: profitLossPct,
    recommended_adaptations: [
      {
        action: 'Transition plot area to Alternate Wetting and Drying (AWD) irrigation',
        impact: 'Recovers up to 28% water deficit without reducing paddy panicle density',
        subsidy_eligible: 'Eligible under TN Micro-Irrigation Scheme (100% drip/sprinkler subsidy)',
      },
      {
        action: 'Incorporate Azospirillum & Phosphobacteria bio-fertilizers',
        impact: 'Cuts synthetic nitrogen and DAP fertilizer requirement by 25%',
        subsidy_eligible: 'Available at subsidized rates via local Primary Agri Cooperative',
      },
      {
        action: `Diversify marginal acreage to climate-resilient ${altCropName}`,
        impact: `Provides +₹${Math.round(altNetProfit - stressNetProfit).toLocaleString('en-IN')} net income buffer under stress`,
        subsidy_eligible: 'National Millet Mission (Free seed kits & guaranteed MSP procurement)',
      },
    ],
  };
}

export class SimulatorController {
  /**
   * GET /api/v1/simulator/crops
   */
  static async getCrops(req: AuthRequest, res: Response) {
    try {
      const crops = await prisma.crop.findMany({
        orderBy: { nameEn: 'asc' },
      });
      return res.json(crops);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to load crops from database' });
    }
  }

  /**
   * GET /api/v1/simulator/simulate
   */
  static async simulateGet(req: AuthRequest, res: Response) {
    try {
      const result = await computeSimulation(req.query);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Simulation error' });
    }
  }

  /**
   * POST /api/v1/simulator/simulate
   */
  static async simulatePost(req: AuthRequest, res: Response) {
    try {
      const result = await computeSimulation(req.body);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Simulation error' });
    }
  }
}

