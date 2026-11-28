import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { AgronomicCalculators } from '../ml';
import { OwnershipVerifier, ResourceOwnershipError } from '../utils/ownership';

const advisoryQuerySchema = z.object({
  farmId: z.string().uuid().optional(),
  crop: z.string().default('paddy'),
  stage: z.enum(['initial', 'vegetative', 'mid_season', 'late_season', 'harvest']).default('mid_season'),
  areaAcres: z.coerce.number().positive().max(10000).default(2.5),
  irrigationMethod: z.enum(['drip', 'sprinkler', 'awd', 'flood']).default('awd'),
  soilMoisturePct: z.coerce.number().min(0).max(100).default(32),
  tempMaxC: z.coerce.number().min(-5).max(55).optional(),
  tempMinC: z.coerce.number().min(-10).max(45).optional(),
});

const createIrrigationRecordSchema = z.object({
  farmId: z.string().uuid(),
  waterVolumeLitres: z.coerce.number().positive().max(10_000_000),
  durationHours: z.coerce.number().positive().max(168),
  method: z.string().min(2).max(100),
  soilMoistureBefore: z.coerce.number().min(0).max(100).optional(),
  soilMoistureAfter: z.coerce.number().min(0).max(100).optional(),
  notes: z.string().max(1000).optional(),
  irrigationDate: z.string().datetime().optional(),
});

const IRRIGATION_EFFICIENCY_MAP: Record<string, number> = {
  drip: 0.9,
  sprinkler: 0.78,
  awd: 0.75,
  flood: 0.5,
};

const CROP_MOISTURE_THRESHOLD: Record<string, number> = {
  paddy: 35,
  cotton: 24,
  groundnut: 25,
  maize: 28,
  sugarcane: 32,
  tomato: 30,
};

export class IrrigationController {
  /**
   * GET /api/v1/irrigation/advisory
   * Computes FAO-56 ET0/ETc water demand and returns farm-contextual irrigation advice.
   */
  static async getAdvisory(req: AuthRequest, res: Response) {
    try {
      const parsed = advisoryQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid advisory parameters', details: parsed.error.flatten() });
      }

      const params = parsed.data;
      let farm: any = null;
      if (req.user?.id) {
        farm = params.farmId
          ? await prisma.farm.findFirst({ where: { id: params.farmId, userId: req.user.id } })
          : await prisma.farm.findFirst({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
      }

      // Pull latest surface weather or forecast for the farm's district if temps not explicitly passed
      let tempMaxC = params.tempMaxC ?? 34;
      let tempMinC = params.tempMinC ?? 24;
      let rainfallExpectedMm = 0;

      if (farm?.district && params.tempMaxC === undefined) {
        const forecast = await prisma.weatherForecast.findFirst({
          where: {
            district: { contains: farm.district, mode: 'insensitive' },
            forecastDate: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
          },
          orderBy: { forecastDate: 'asc' },
        });
        if (forecast) {
          tempMaxC = forecast.tempMaxC;
          tempMinC = forecast.tempMinC;
          rainfallExpectedMm = forecast.rainfallExpectedMm;
        }
      }

      const areaAcres = params.areaAcres || farm?.totalArea || 2.5;
      const et0MmPerDay = AgronomicCalculators.calculateFAO56ET0({ tempMaxC, tempMinC });
      const efficiency = IRRIGATION_EFFICIENCY_MAP[params.irrigationMethod] ?? 0.75;
      const waterDemand = AgronomicCalculators.calculateWaterRequirement({
        et0Mm: et0MmPerDay,
        crop: params.crop,
        stage: params.stage,
        areaAcres,
        irrigationEfficiency: efficiency,
      });

      const floodBaseline = AgronomicCalculators.calculateWaterRequirement({
        et0Mm: et0MmPerDay,
        crop: params.crop,
        stage: params.stage,
        areaAcres,
        irrigationEfficiency: IRRIGATION_EFFICIENCY_MAP.flood,
      });

      const savingsPct =
        floodBaseline.totalDailyWaterLiters > 0
          ? Math.max(
              0,
              Math.round(
                ((floodBaseline.totalDailyWaterLiters - waterDemand.totalDailyWaterLiters) /
                  floodBaseline.totalDailyWaterLiters) *
                  1000
              ) / 10
            )
          : 0;

      const cropKey = params.crop.toLowerCase();
      const thresholdPct = CROP_MOISTURE_THRESHOLD[cropKey] ?? 30;
      const isDeficit = params.soilMoisturePct < thresholdPct;
      const rainWillCover = rainfallExpectedMm >= waterDemand.netEtcMmPerDay;

      let urgency: 'URGENT' | 'SKIP_RAIN' | 'OPTIMAL' = 'OPTIMAL';
      let recommendationTitle = 'Moisture Optimal — Monitor Only';
      let recommendationDetail = `Current soil moisture (${params.soilMoisturePct}%) is above the ${thresholdPct}% trigger threshold for ${params.crop}.`;

      if (rainWillCover) {
        urgency = 'SKIP_RAIN';
        recommendationTitle = 'Skip Irrigation — Rain Expected';
        recommendationDetail = `Forecast expects ${rainfallExpectedMm} mm rainfall, exceeding today's net ETc (${waterDemand.netEtcMmPerDay} mm). Defer pumping to avoid waterlogging.`;
      } else if (isDeficit) {
        urgency = 'URGENT';
        recommendationTitle = 'Irrigation Recommended';
        recommendationDetail = `Soil moisture (${params.soilMoisturePct}%) is below the ${thresholdPct}% threshold. Apply ${waterDemand.dailyWaterLitersPerAcre.toLocaleString()} L/acre (${waterDemand.totalDailyWaterLiters.toLocaleString()} L total for ${areaAcres} acres) using ${params.irrigationMethod.toUpperCase()}.`;
      }

      return res.json({
        farm: farm ? { id: farm.id, name: farm.name, district: farm.district, totalArea: farm.totalArea } : null,
        inputs: {
          crop: params.crop,
          stage: params.stage,
          areaAcres,
          irrigationMethod: params.irrigationMethod,
          soilMoisturePct: params.soilMoisturePct,
          tempMaxC,
          tempMinC,
          rainfallExpectedMm,
        },
        metrics: {
          et0MmPerDay,
          ...waterDemand,
          waterSavingsVsFloodPct: savingsPct,
          dailySavingsLiters: Math.max(0, floodBaseline.totalDailyWaterLiters - waterDemand.totalDailyWaterLiters),
          moistureThresholdPct: thresholdPct,
        },
        advisory: {
          urgency,
          title: recommendationTitle,
          detail: recommendationDetail,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to compute irrigation advisory' });
    }
  }

  /**
   * GET /api/v1/irrigation/records
   */
  static async listRecords(req: AuthRequest, res: Response) {
    try {
      const farms = await prisma.farm.findMany({
        where: { userId: req.user!.id },
        select: { id: true, name: true },
      });

      if (farms.length === 0) {
        return res.json([]);
      }

      const farmIds = farms.map((f) => f.id);
      const farmNameById = new Map(farms.map((f) => [f.id, f.name]));

      const records = await prisma.irrigationRecord.findMany({
        where: { farmId: { in: farmIds } },
        orderBy: { irrigationDate: 'desc' },
        take: 50,
      });

      return res.json(
        records.map((r) => ({
          ...r,
          farmName: farmNameById.get(r.farmId) || 'Farm',
        }))
      );
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to load irrigation records' });
    }
  }

  /**
   * POST /api/v1/irrigation/records
   */
  static async createRecord(req: AuthRequest, res: Response) {
    try {
      const parsed = createIrrigationRecordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid irrigation record payload', details: parsed.error.flatten() });
      }

      const data = parsed.data;
      await OwnershipVerifier.verifyFarmOwnership(req, data.farmId);

      const record = await prisma.irrigationRecord.create({
        data: {
          farmId: data.farmId,
          waterVolumeLitres: data.waterVolumeLitres,
          durationHours: data.durationHours,
          method: data.method,
          soilMoistureBefore: data.soilMoistureBefore,
          soilMoistureAfter: data.soilMoistureAfter,
          notes: data.notes,
          irrigationDate: data.irrigationDate ? new Date(data.irrigationDate) : new Date(),
        },
      });

      return res.status(201).json(record);
    } catch (err: any) {
      if (err instanceof ResourceOwnershipError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return res.status(500).json({ error: err.message || 'Failed to save irrigation record' });
    }
  }

  /**
   * DELETE /api/v1/irrigation/records/:id
   */
  static async deleteRecord(req: AuthRequest, res: Response) {
    try {
      const existing = await prisma.irrigationRecord.findUnique({ where: { id: req.params.id } });
      if (!existing) {
        return res.status(404).json({ error: 'Irrigation record not found' });
      }
      await OwnershipVerifier.verifyFarmOwnership(req, existing.farmId);

      await prisma.irrigationRecord.delete({ where: { id: existing.id } });
      return res.json({ deleted: true, id: existing.id });
    } catch (err: any) {
      if (err instanceof ResourceOwnershipError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return res.status(500).json({ error: err.message || 'Failed to delete irrigation record' });
    }
  }
}
