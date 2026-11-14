import { prisma } from '../config/db';
import { logger } from '../utils/logger';
import { DataNormalizationService } from './data-normalization.service';

export interface SoilTestInput {
  sampleNumber?: string;
  state?: string;
  district: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  soilType: string;
  ph: number;
  ec: number;
  organicCarbonPercent: number;
  availableN: number;
  availableP: number;
  availableK: number;
  availableS?: number | null;
  availableZn?: number | null;
  availableB?: number | null;
  availableFe?: number | null;
  source?: string;
  testDate?: Date | string;
}

export class SoilDataService {
  private static readonly PROVIDER_CODE = 'SOIL_HEALTH_CARD';

  /**
   * Determine fertility rating based on ICAR / TNAU Soil Testing Laboratory standards
   */
  static evaluateFertilityIndex(n: number, p: number, k: number, oc: number): 'Low' | 'Medium' | 'High' {
    let score = 0;
    // Nitrogen (kg/ha): < 280 Low (1), 280-560 Med (2), > 560 High (3)
    score += n < 280 ? 1 : n <= 560 ? 2 : 3;
    // Phosphorus (kg/ha): < 11 Low (1), 11-22 Med (2), > 22 High (3)
    score += p < 11 ? 1 : p <= 22 ? 2 : 3;
    // Potassium (kg/ha): < 118 Low (1), 118-280 Med (2), > 280 High (3)
    score += k < 118 ? 1 : k <= 280 ? 2 : 3;
    // Organic Carbon (%): < 0.5 Low (1), 0.5-0.75 Med (2), > 0.75 High (3)
    score += oc < 0.5 ? 1 : oc <= 0.75 ? 2 : 3;

    const avg = score / 4;
    if (avg < 1.67) return 'Low';
    if (avg <= 2.33) return 'Medium';
    return 'High';
  }

  /**
   * Ingest and record verified Soil Health Card metrics
   */
  static async recordSoilTest(input: SoilTestInput): Promise<{
    id: string;
    fertilityIndex: string;
    stcrRecommendations: Record<string, string>;
  }> {
    const canonicalDistrict = DataNormalizationService.normalizeDistrictName(input.district);
    const fertilityIndex = this.evaluateFertilityIndex(
      input.availableN,
      input.availableP,
      input.availableK,
      input.organicCarbonPercent
    );

    const testDateObj = input.testDate ? new Date(input.testDate) : new Date();

    const sampleNo = input.sampleNumber || `SHC-TN-${canonicalDistrict.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`;

    const record = await prisma.soilRecord.upsert({
      where: { sampleNumber: sampleNo },
      update: {
        district: canonicalDistrict,
        village: input.village || undefined,
        latitude: input.latitude || undefined,
        longitude: input.longitude || undefined,
        soilType: input.soilType,
        ph: input.ph,
        ec: input.ec,
        organicCarbonPercent: input.organicCarbonPercent,
        availableN: input.availableN,
        availableP: input.availableP,
        availableK: input.availableK,
        availableS: input.availableS ?? null,
        availableZn: input.availableZn ?? null,
        availableB: input.availableB ?? null,
        availableFe: input.availableFe ?? null,
        fertilityIndex,
        testDate: testDateObj,
      },
      create: {
        sampleNumber: sampleNo,
        state: 'Tamil Nadu',
        district: canonicalDistrict,
        village: input.village || null,
        latitude: input.latitude || null,
        longitude: input.longitude || null,
        soilType: input.soilType,
        ph: input.ph,
        ec: input.ec,
        organicCarbonPercent: input.organicCarbonPercent,
        availableN: input.availableN,
        availableP: input.availableP,
        availableK: input.availableK,
        availableS: input.availableS ?? null,
        availableZn: input.availableZn ?? null,
        availableB: input.availableB ?? null,
        availableFe: input.availableFe ?? null,
        fertilityIndex,
        source: input.source || 'Soil Health Card Portal',
        testDate: testDateObj,
        createdAt: new Date(),
      },
    });

    // Compute STCR Stoichiometric Fertilizer Dosage for Paddy (Target: 6.0 t/ha)
    // TNAU STCR Calibration Equations:
    // FN = 4.39 * T - 0.52 * SN
    // FP2O5 = 2.22 * T - 0.63 * SP
    // FK2O = 2.44 * T - 0.35 * SK
    const targetYield = 6.0;
    const reqN = Math.max(20, Math.round(4.39 * targetYield * 10 - 0.52 * input.availableN));
    const reqP = Math.max(15, Math.round(2.22 * targetYield * 10 - 0.63 * input.availableP));
    const reqK = Math.max(15, Math.round(2.44 * targetYield * 10 - 0.35 * input.availableK));

    const ureaBags = (reqN / 0.46 / 45).toFixed(1);
    const dapBags = (reqP / 0.46 / 50).toFixed(1);
    const mopBags = (reqK / 0.60 / 50).toFixed(1);

    return {
      id: record.id,
      fertilityIndex,
      stcrRecommendations: {
        targetYield: `${targetYield} Tonnes/Hectare`,
        nitrogenRequirement: `${reqN} kg N/ha (approx ${ureaBags} bags Urea 45kg)`,
        phosphorusRequirement: `${reqP} kg P2O5/ha (approx ${dapBags} bags DAP 50kg)`,
        potassiumRequirement: `${reqK} kg K2O/ha (approx ${mopBags} bags MOP 50kg)`,
        soilReaction: input.ph < 6.5 ? 'Acidic: Apply 500 kg/ha Agricultural Lime' : input.ph > 8.2 ? 'Alkaline: Apply 500 kg/ha Gypsum' : 'Neutral & Optimal',
      },
    };
  }

  /**
   * Seed regional baseline soil profiles for Tamil Nadu agroclimatic zones
   */
  static async seedRegionalBaselines(): Promise<number> {
    const baselines: SoilTestInput[] = [
      { district: 'Thanjavur', soilType: 'Clayey Alluvium (Delta)', ph: 7.2, ec: 0.35, organicCarbonPercent: 0.62, availableN: 245, availableP: 18.5, availableK: 260, availableZn: 1.1, sampleNumber: 'SHC-BASE-THANJAVUR' },
      { district: 'Tiruvarur', soilType: 'Heavy Coastal Alluvium', ph: 7.4, ec: 0.48, organicCarbonPercent: 0.58, availableN: 230, availableP: 16.0, availableK: 285, availableZn: 0.9, sampleNumber: 'SHC-BASE-TIRUVARUR' },
      { district: 'Coimbatore', soilType: 'Red Loam / Calcareous Black Soil', ph: 7.8, ec: 0.28, organicCarbonPercent: 0.48, availableN: 195, availableP: 22.0, availableK: 320, availableZn: 0.8, sampleNumber: 'SHC-BASE-COIMBATORE' },
      { district: 'Madurai', soilType: 'Deep Black Cotton Soil', ph: 7.9, ec: 0.42, organicCarbonPercent: 0.52, availableN: 210, availableP: 14.5, availableK: 290, availableZn: 1.0, sampleNumber: 'SHC-BASE-MADURAI' },
      { district: 'Salem', soilType: 'Red Sandy Loam', ph: 6.8, ec: 0.22, organicCarbonPercent: 0.55, availableN: 220, availableP: 19.0, availableK: 210, availableZn: 1.2, sampleNumber: 'SHC-BASE-SALEM' },
    ];

    let count = 0;
    for (const b of baselines) {
      await this.recordSoilTest(b);
      count++;
    }
    return count;
  }
}
