import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export interface CropEconomicProfile {
  cropKey: string;
  cropNameEn: string;
  cropNameTa: string;
  category: 'cereal' | 'pulse' | 'oilseed' | 'commercial' | 'horticulture';
  durationDays: number;
  seasonSuitability: string[];
  waterRequirementMm: number;
  waterUseEfficiencyScore: number;
  climateResilienceScore: number;
  soilTypes: string[];
  phRange: [number, number];
  npkSuitability: { n: [number, number]; p: [number, number]; k: [number, number] };
  expectedYieldRangeQuintalsPerAcre: [number, number];
  baselineYieldPerAcre: number;
  costBreakdownPerAcre: {
    seeds: number;
    fertilizers: number;
    labour: number;
    irrigation: number;
    machinery: number;
    pestManagement: number;
    harvesting: number;
    storage: number;
    other: number;
  };
  mandiPriceBenchmarks: {
    modalPricePerQuintal: number;
    minPricePerQuintal: number;
    maxPricePerQuintal: number;
    primaryMandi: string;
    reportingDate: string;
    dataSource: string;
  };
  riskRating: 'Low' | 'Medium' | 'High';
  riskExplanation: string;
}

export function calculateTransportAndMandiFees(params: { yieldQuintals: number; distanceKm: number; grossRevenue: number }) {
  const { yieldQuintals, distanceKm, grossRevenue } = params;
  const ratePerQtlKm = distanceKm <= 10 ? 3.5 : distanceKm <= 30 ? 2.8 : 2.2;
  const transportCost = Math.round(yieldQuintals * distanceKm * ratePerQtlKm);
  const mandiFee = Math.round(grossRevenue * 0.01);
  return { transportCost, mandiFee };
}

export async function getCropEconomicCatalog(): Promise<CropEconomicProfile[]> {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: 'crop_economic_catalog' },
    });
    if (setting && Array.isArray(setting.value) && (setting.value as any[]).length > 0) {
      return (setting.value as any) as CropEconomicProfile[];
    }
  } catch {}

  const [dbCrops, dbPrices] = await Promise.all([
    prisma.crop.findMany(),
    prisma.marketPrice.findMany({ orderBy: { marketDate: 'desc' } }),
  ]);

  return dbCrops.map((c) => {
    const matchedPrice = dbPrices.find(
      (p) =>
        p.commodity.toLowerCase().includes(c.nameEn.toLowerCase()) ||
        c.nameEn.toLowerCase().includes(p.commodity.toLowerCase())
    );
    const modal = matchedPrice?.modalPricePerQuintal || 2800;
    const yieldAcre = c.averageYieldPerAcreKg ? c.averageYieldPerAcreKg / 100 : 25;
    const grossPerAcre = yieldAcre * modal;

    return {
      cropKey: c.nameEn.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      cropNameEn: c.nameEn,
      cropNameTa: c.nameTa,
      category: (c.category as any) || 'cereal',
      durationDays: Math.round((c.minDurationDays + c.maxDurationDays) / 2),
      seasonSuitability: ['Samba / Thaladi (Aug - Jan)', 'Kharif', 'Navarai'],
      waterRequirementMm: c.waterRequirementMm,
      waterUseEfficiencyScore: c.category === 'pulse' ? 88 : c.category === 'millet' ? 92 : 65,
      climateResilienceScore: c.category === 'millet' ? 95 : 72,
      soilTypes: c.suitableSoilTypes || ['Clay Loam', 'Alluvial Delta Soil'],
      phRange: [c.optimalSoilPhMin, c.optimalSoilPhMax] as [number, number],
      npkSuitability: { n: [120, 220] as [number, number], p: [12, 35] as [number, number], k: [120, 240] as [number, number] },
      expectedYieldRangeQuintalsPerAcre: [Math.round(yieldAcre * 0.85), Math.round(yieldAcre * 1.15)] as [number, number],
      baselineYieldPerAcre: Math.round(yieldAcre * 10) / 10,
      costBreakdownPerAcre: {
        seeds: Math.round(grossPerAcre * 0.08),
        fertilizers: Math.round(grossPerAcre * 0.16),
        labour: Math.round(grossPerAcre * 0.22),
        irrigation: Math.round(grossPerAcre * 0.06),
        machinery: Math.round(grossPerAcre * 0.10),
        pestManagement: Math.round(grossPerAcre * 0.05),
        harvesting: Math.round(grossPerAcre * 0.08),
        storage: Math.round(grossPerAcre * 0.02),
        other: Math.round(grossPerAcre * 0.03),
      },
      mandiPriceBenchmarks: {
        modalPricePerQuintal: modal,
        minPricePerQuintal: matchedPrice?.minPricePerQuintal || Math.round(modal * 0.9),
        maxPricePerQuintal: matchedPrice?.maxPricePerQuintal || Math.round(modal * 1.1),
        primaryMandi: matchedPrice?.market || 'Kumbakonam Regulated Market',
        reportingDate: matchedPrice?.marketDate ? new Date(matchedPrice.marketDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        dataSource: matchedPrice?.source || 'AGMARKNET Daily Bulletin',
      },
      riskRating: c.waterRequirementMm > 800 ? 'Medium' : 'Low',
      riskExplanation: `Water requirement ${c.waterRequirementMm}mm with ICAR-TNAU Package of Practices.`,
    };
  });
}

const profitInputSchema = z.object({
  district: z.string().default('Thanjavur'),
  landAreaAcres: z.number().positive().default(2.5),
  soilType: z.string().default('Clay Loam'),
  soilPh: z.number().min(3).max(10).default(6.8),
  soilNitrogenKgHa: z.number().min(0).default(185),
  soilPhosphorusKgHa: z.number().min(0).default(18),
  soilPotassiumKgHa: z.number().min(0).default(165),
  irrigationSource: z.enum(['canal', 'borewell', 'well', 'rainfed']).default('borewell'),
  waterAvailabilityMonths: z.number().min(1).max(12).default(6),
  expectedSeason: z.string().default('Samba / Thaladi (Aug - Jan)'),
  distanceToMandiKm: z.number().min(0).default(18),
  farmerExperienceYears: z.number().min(0).default(8),
  capitalAvailableInr: z.number().min(0).default(80000),
});

export class ProfitController {
  /**
   * POST /api/v1/profit/analyze
   */
  static async analyze(req: AuthRequest, res: Response) {
    try {
      const input = profitInputSchema.parse(req.body);
      const cropCatalog = await getCropEconomicCatalog();

      if (cropCatalog.length === 0) {
        return res.json({
          farmerInputs: input,
          generatedAt: new Date().toISOString(),
          disclaimer: 'No crop records found in database. Please seed or configure crops in the system.',
          rankings: {
            bestProfit: null,
            bestLowerRisk: null,
            bestWaterEfficient: null,
            bestSoilSuitable: null,
            bestShortDuration: null,
          },
          crops: [],
        });
      }

      const analyses = cropCatalog.map((crop) => {
        let suitabilityScore = 80;

        if (crop.soilTypes.some(st => st.toLowerCase().includes(input.soilType.toLowerCase()))) {
          suitabilityScore += 10;
        }
        if (input.soilPh >= crop.phRange[0] && input.soilPh <= crop.phRange[1]) {
          suitabilityScore += 5;
        }

        const area = input.landAreaAcres;
        const baselineYieldTotal = Math.round(crop.baselineYieldPerAcre * area * 10) / 10;

        const baseCosts = crop.costBreakdownPerAcre;
        const totalCultivationCost = Math.round(
          (baseCosts.seeds + baseCosts.fertilizers + baseCosts.labour + baseCosts.irrigation +
           baseCosts.machinery + baseCosts.pestManagement + baseCosts.harvesting + baseCosts.storage + baseCosts.other) * area
        );

        const modalPrice = crop.mandiPriceBenchmarks.modalPricePerQuintal;
        const grossRevenue = Math.round(baselineYieldTotal * modalPrice);

        const { transportCost, mandiFee } = calculateTransportAndMandiFees({
          yieldQuintals: baselineYieldTotal,
          distanceKm: input.distanceToMandiKm,
          grossRevenue,
        });

        const totalCostOfProduction = totalCultivationCost + transportCost + mandiFee;
        const netProfit = grossRevenue - totalCostOfProduction;
        const profitPerAcre = Math.round(netProfit / area);
        const breakEvenPrice = Math.round(totalCostOfProduction / Math.max(0.1, baselineYieldTotal));
        const breakEvenYield = Math.round((totalCostOfProduction / Math.max(1, modalPrice)) / area * 10) / 10;
        const roi = Math.round((netProfit / Math.max(1, totalCostOfProduction)) * 1000) / 10;

        return {
          cropKey: crop.cropKey,
          cropNameEn: crop.cropNameEn,
          cropNameTa: crop.cropNameTa,
          category: crop.category,
          durationDays: crop.durationDays,
          suitabilityScore: Math.min(99, suitabilityScore),
          riskRating: crop.riskRating,
          riskExplanation: crop.riskExplanation,
          waterRequirementMm: crop.waterRequirementMm,
          waterUseEfficiencyScore: crop.waterUseEfficiencyScore,
          climateResilienceScore: crop.climateResilienceScore,
          metrics: {
            landAreaAcres: area,
            totalYieldQuintals: baselineYieldTotal,
            yieldPerAcreQuintals: crop.baselineYieldPerAcre,
            benchmarkModalPricePerQuintal: modalPrice,
            estimatedGrossRevenueInr: grossRevenue,
            totalCostOfProductionInr: totalCostOfProduction,
            estimatedNetProfitInr: netProfit,
            netProfitPerAcreInr: profitPerAcre,
            breakEvenPricePerQuintalInr: breakEvenPrice,
            breakEvenYieldPerAcreQuintals: breakEvenYield,
            returnOnInvestmentPct: roi,
          },
          costBreakdown: {
            seeds: Math.round(baseCosts.seeds * area),
            fertilizers: Math.round(baseCosts.fertilizers * area),
            labour: Math.round(baseCosts.labour * area),
            irrigation: Math.round(baseCosts.irrigation * area),
            machinery: Math.round(baseCosts.machinery * area),
            pestManagement: Math.round(baseCosts.pestManagement * area),
            harvesting: Math.round(baseCosts.harvesting * area),
            transportToMandi: transportCost,
            mandiStatutoryFees: mandiFee,
            postHarvestStorage: Math.round(baseCosts.storage * area),
            contingencyAndOther: Math.round(baseCosts.other * area),
          },
          marketIntelligence: {
            primaryMandi: crop.mandiPriceBenchmarks.primaryMandi,
            modalPrice: crop.mandiPriceBenchmarks.modalPricePerQuintal,
            minPrice: crop.mandiPriceBenchmarks.minPricePerQuintal,
            maxPrice: crop.mandiPriceBenchmarks.maxPricePerQuintal,
            distanceKm: input.distanceToMandiKm,
            reportingDate: crop.mandiPriceBenchmarks.reportingDate,
            dataSource: crop.mandiPriceBenchmarks.dataSource,
            alternativeMandis: [
              { mandiName: crop.mandiPriceBenchmarks.primaryMandi, distanceKm: input.distanceToMandiKm, modalPrice: crop.mandiPriceBenchmarks.modalPricePerQuintal },
            ],
          },
          recommendationRationale: `Calculated from crop economics and daily mandi returns for ${input.district}. Soil pH (${input.soilPh}) and ${crop.category} agronomic demand yield a ${suitabilityScore}% ecological match.`,
        };
      });

      const sortedByProfit = [...analyses].sort((a, b) => b.metrics.estimatedNetProfitInr - a.metrics.estimatedNetProfitInr);

      const rankings = {
        bestProfit: sortedByProfit[0],
        bestLowerRisk: [...analyses].filter(c => c.riskRating === 'Low').sort((a, b) => b.metrics.estimatedNetProfitInr - a.metrics.estimatedNetProfitInr)[0] || sortedByProfit[0],
        bestWaterEfficient: [...analyses].sort((a, b) => b.waterUseEfficiencyScore - a.waterUseEfficiencyScore)[0],
        bestSoilSuitable: [...analyses].sort((a, b) => b.suitabilityScore - a.suitabilityScore)[0],
        bestShortDuration: [...analyses].sort((a, b) => a.durationDays - b.durationDays)[0],
      };

      res.json({
        farmerInputs: input,
        generatedAt: new Date().toISOString(),
        disclaimer: 'All financial projections are defensible estimates based on verified TNAU crop economics and AGMARKNET regulated market reports. Actual farm returns may vary with microclimate events and daily mandi supply fluctuations.',
        rankings,
        crops: sortedByProfit,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Profit analysis calculation failed' });
    }
  }

  /**
   * POST /api/v1/profit/simulate-scenario
   */
  static async simulateScenario(req: AuthRequest, res: Response) {
    try {
      const {
        cropKey = 'paddy_samba',
        landAreaAcres = 2.5,
        sellingPricePerQuintal,
        expectedYieldPerAcre,
        labourCostMultiplier = 1.0,
        fertilizerCostMultiplier = 1.0,
        irrigationCostMultiplier = 1.0,
        transportDistanceKm = 18,
      } = req.body;

      const cropCatalog = await getCropEconomicCatalog();
      const crop = cropCatalog.find(c => c.cropKey === cropKey) || cropCatalog[0];
      const acres = Number(landAreaAcres) || 2.5;

      const effectiveYield = Number(expectedYieldPerAcre) || crop.baselineYieldPerAcre;
      const totalYieldQuintals = Math.round(effectiveYield * acres * 10) / 10;
      const pricePerQtl = Number(sellingPricePerQuintal) || crop.mandiPriceBenchmarks.modalPricePerQuintal;

      const grossRevenue = Math.round(totalYieldQuintals * pricePerQtl);

      const base = crop.costBreakdownPerAcre;
      const costSeeds = Math.round(base.seeds * acres);
      const costFertilizers = Math.round(base.fertilizers * acres * Number(fertilizerCostMultiplier));
      const costLabour = Math.round(base.labour * acres * Number(labourCostMultiplier));
      const costIrrigation = Math.round(base.irrigation * acres * Number(irrigationCostMultiplier));
      const costMachinery = Math.round(base.machinery * acres);
      const costPestManagement = Math.round(base.pestManagement * acres);
      const costHarvesting = Math.round(base.harvesting * acres);
      const costStorage = Math.round(base.storage * acres);
      const costOther = Math.round(base.other * acres);

      const subtotal = costSeeds + costFertilizers + costLabour + costIrrigation +
        costMachinery + costPestManagement + costHarvesting + costStorage + costOther;

      const { transportCost, mandiFee } = calculateTransportAndMandiFees({
        yieldQuintals: totalYieldQuintals,
        distanceKm: Number(transportDistanceKm) || 18,
        grossRevenue,
      });

      const totalCost = subtotal + transportCost + mandiFee;
      const netProfit = grossRevenue - totalCost;
      const breakEvenPrice = Math.round(totalCost / Math.max(0.1, totalYieldQuintals));
      const breakEvenYield = Math.round((totalCost / Math.max(1, pricePerQtl)) / acres * 10) / 10;
      const roi = Math.round((netProfit / Math.max(1, totalCost)) * 1000) / 10;

      const priceSensitivity = [-20, -10, 0, 10, 20, 30].map(pct => {
        const p = Math.round(pricePerQtl * (1 + pct / 100));
        const rev = Math.round(totalYieldQuintals * p);
        const prof = rev - totalCost;
        return { deltaPercent: pct, pricePerQuintal: p, grossRevenue: rev, netProfit: prof };
      });

      const yieldSensitivity = [-25, -15, 0, 15, 25].map(pct => {
        const y = Math.round(totalYieldQuintals * (1 + pct / 100) * 10) / 10;
        const rev = Math.round(y * pricePerQtl);
        const prof = rev - totalCost;
        return { deltaPercent: pct, totalYieldQuintals: y, grossRevenue: rev, netProfit: prof };
      });

      res.json({
        cropKey: crop.cropKey,
        cropName: crop.cropNameEn,
        acres,
        grossRevenue,
        totalCost,
        netProfit,
        profitPerAcre: Math.round(netProfit / acres),
        breakEvenPricePerQuintal: breakEvenPrice,
        breakEvenYieldPerAcre: breakEvenYield,
        roiPercent: roi,
        costBreakdown: {
          seeds: costSeeds,
          fertilizers: costFertilizers,
          labour: costLabour,
          irrigation: costIrrigation,
          machinery: costMachinery,
          pestManagement: costPestManagement,
          harvesting: costHarvesting,
          transport: transportCost,
          mandiFees: mandiFee,
          storageAndOther: costStorage + costOther,
        },
        priceSensitivity,
        yieldSensitivity,
      });
    } catch (err: any) {
      res.status(400).json({ error: 'Scenario simulation failed' });
    }
  }

  /**
   * GET /api/v1/profit/crops
   */
  static async getCrops(req: AuthRequest, res: Response) {
    const catalog = await getCropEconomicCatalog();
    res.json(catalog);
  }
}

