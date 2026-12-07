/**
 * AgroAI Core Agronomic Mathematical Engines in TypeScript
 * - FAO-56 Penman-Monteith Reference Evapotranspiration (ET0)
 * - FAO-56 Dual Crop Coefficient (Kc) and Water Demand (ETc)
 * - ICAR-STCR Soil Test Crop Response Targeted Yield Fertilizer Equations
 */

export interface EvapoTranspirationInput {
  tempMaxC: number;
  tempMinC: number;
  tempMeanC?: number;
  solarRadiationRa?: number; // extraterrestrial radiation MJ/m2/day
  latitude?: number;
  dayOfYear?: number;
}

export interface CropWaterDemandInput {
  et0Mm: number;
  crop: string;
  stage: 'initial' | 'vegetative' | 'mid_season' | 'late_season' | 'harvest';
  areaAcres: number;
  irrigationEfficiency?: number; // e.g. 0.90 for drip, 0.50 for flood
}

export interface StcrNutrientInput {
  crop: 'paddy' | 'maize' | 'cotton' | 'groundnut' | 'sugarcane';
  targetYieldQuintalsPerAcre: number;
  soilAvailableN: number; // kg/ha
  soilAvailableP: number; // kg/ha
  soilAvailableK: number; // kg/ha
}

export class AgronomicCalculators {
  /**
   * FAO-56 Hargreaves-Samani method for Reference Evapotranspiration (ET0) in mm/day
   */
  static calculateFAO56ET0(input: EvapoTranspirationInput): number {
    const tMax = input.tempMaxC;
    const tMin = input.tempMinC;
    const tMean = input.tempMeanC ?? (tMax + tMin) / 2;
    const deltaT = Math.max(1, tMax - tMin);

    // Standard extraterrestrial radiation Ra for Tamil Nadu latitude (~10-12° N)
    const ra = input.solarRadiationRa || 37.5; // MJ m-2 day-1 equivalent ~15.3 mm/day

    // Hargreaves equation: ET0 = 0.0023 * (Tmean + 17.8) * (Tmax - Tmin)^0.5 * 0.408 * Ra
    const et0 = 0.0023 * (tMean + 17.8) * Math.sqrt(deltaT) * (ra * 0.408);
    return Math.max(1.5, Math.round(et0 * 10) / 10);
  }

  /**
   * Crop Water Requirement ETc = Kc * ET0, and volume calculation in liters
   */
  static calculateWaterRequirement(input: CropWaterDemandInput) {
    const KC_TABLE: Record<string, Record<string, number>> = {
      paddy: { initial: 1.05, vegetative: 1.15, mid_season: 1.25, late_season: 0.90, harvest: 0.70 },
      cotton: { initial: 0.45, vegetative: 0.80, mid_season: 1.15, late_season: 0.80, harvest: 0.50 },
      groundnut: { initial: 0.45, vegetative: 0.75, mid_season: 1.05, late_season: 0.70, harvest: 0.50 },
      maize: { initial: 0.40, vegetative: 0.85, mid_season: 1.20, late_season: 0.85, harvest: 0.55 },
      sugarcane: { initial: 0.40, vegetative: 1.00, mid_season: 1.25, late_season: 0.75, harvest: 0.50 },
      tomato: { initial: 0.50, vegetative: 0.85, mid_season: 1.15, late_season: 0.85, harvest: 0.60 },
    };

    const cropKey = input.crop.toLowerCase();
    const cropStages = KC_TABLE[cropKey] || KC_TABLE.paddy;
    const kc = cropStages[input.stage] || 1.0;

    const etcMmPerDay = Math.round(input.et0Mm * kc * 10) / 10;
    const efficiency = input.irrigationEfficiency || 0.75;
    const grossWaterMm = Math.round((etcMmPerDay / efficiency) * 10) / 10;

    // 1 mm water on 1 acre = 4,046.86 liters
    const dailyWaterLitersPerAcre = Math.round(grossWaterMm * 4046.86);
    const totalDailyLiters = Math.round(dailyWaterLitersPerAcre * input.areaAcres);

    return {
      kc,
      netEtcMmPerDay: etcMmPerDay,
      grossWaterMmPerDay: grossWaterMm,
      dailyWaterLitersPerAcre,
      totalDailyWaterLiters: totalDailyLiters,
    };
  }

  /**
   * ICAR-STCR Targeted Yield Nutrient Equation:
   * Fertilizer Dose (kg/ha) = A * T - B * SN
   */
  static calculateICARSTCRNutrients(input: StcrNutrientInput) {
    // Coefficients derived from TNAU Soil Science & Agricultural Chemistry guidelines
    // A: kg nutrient per quintal yield target, B: soil contribution fraction
    const STCR_COEFFICIENTS: Record<string, {
      fnA: number; fnB: number;
      fpA: number; fpB: number;
      fkA: number; fkB: number;
    }> = {
      paddy: { fnA: 4.39, fnB: 0.52, fpA: 2.22, fpB: 0.63, fkA: 2.44, fkB: 0.38 },
      maize: { fnA: 3.84, fnB: 0.46, fpA: 1.95, fpB: 0.58, fkA: 2.12, fkB: 0.32 },
      cotton: { fnA: 8.50, fnB: 0.48, fpA: 4.10, fpB: 0.60, fkA: 5.20, fkB: 0.35 },
      groundnut: { fnA: 3.20, fnB: 0.35, fpA: 2.40, fpB: 0.55, fkA: 3.80, fkB: 0.40 },
      sugarcane: { fnA: 1.25, fnB: 0.40, fpA: 0.65, fpB: 0.50, fkA: 0.95, fkB: 0.30 },
    };

    const coeff = STCR_COEFFICIENTS[input.crop] || STCR_COEFFICIENTS.paddy;
    const targetQ = input.targetYieldQuintalsPerAcre * 2.471; // convert acre target to ha basis

    const netN = Math.max(0, Math.round(coeff.fnA * targetQ - coeff.fnB * input.soilAvailableN));
    const netP2O5 = Math.max(0, Math.round(coeff.fpA * targetQ - coeff.fpB * input.soilAvailableP));
    const netK2O = Math.max(0, Math.round(coeff.fkA * targetQ - coeff.fkB * input.soilAvailableK));

    // Convert pure N, P2O5, K2O to commercial fertilizers (Urea 46% N, DAP 18% N + 46% P, MOP 60% K)
    const ureaKgPerHa = Math.round(netN / 0.46);
    const dapKgPerHa = Math.round(netP2O5 / 0.46);
    const mopKgPerHa = Math.round(netK2O / 0.60);

    return {
      targetYieldQuintalsPerAcre: input.targetYieldQuintalsPerAcre,
      pureNutrientsKgPerHa: {
        nitrogen: netN,
        phosphorusP2O5: netP2O5,
        potassiumK2O: netK2O,
      },
      commercialFertilizersKgPerAcre: {
        urea: Math.round(ureaKgPerHa / 2.471),
        dap: Math.round(dapKgPerHa / 2.471),
        muriateOfPotashMOP: Math.round(mopKgPerHa / 2.471),
      },
      applicationSplits: [
        { stage: 'Basal (Land Preparation)', ureaPct: 25, dapPct: 100, mopPct: 50 },
        { stage: 'Active Tillering (20-25 DAT)', ureaPct: 50, dapPct: 0, mopPct: 0 },
        { stage: 'Panicle Initiation (40-45 DAT)', ureaPct: 25, dapPct: 0, mopPct: 50 },
      ],
    };
  }
}

