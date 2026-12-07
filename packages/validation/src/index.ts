import { z } from "zod";

export const irrigationAdvisoryQuerySchema = z.object({
  farmId: z.string().uuid().optional(),
  crop: z.string().default("paddy"),
  stage: z
    .enum(["initial", "vegetative", "mid_season", "late_season", "harvest"])
    .default("mid_season"),
  areaAcres: z.coerce.number().positive().max(10000).default(2.5),
  irrigationMethod: z.enum(["drip", "sprinkler", "awd", "flood"]).default("awd"),
  soilMoisturePct: z.coerce.number().min(0).max(100).default(32),
  tempMaxC: z.coerce.number().min(-5).max(55).optional(),
  tempMinC: z.coerce.number().min(-10).max(45).optional(),
});

export const createIrrigationRecordSchema = z.object({
  farmId: z.string().uuid(),
  waterVolumeLitres: z.coerce.number().positive().max(10_000_000),
  durationHours: z.coerce.number().positive().max(168),
  method: z.string().min(2).max(100),
  soilMoistureBefore: z.coerce.number().min(0).max(100).optional(),
  soilMoistureAfter: z.coerce.number().min(0).max(100).optional(),
  notes: z.string().max(1000).optional(),
  irrigationDate: z.string().datetime().optional(),
});

export const createHarvestRecordSchema = z.object({
  farmId: z.string().uuid(),
  cropName: z.string().min(1).max(120),
  yieldKg: z.coerce.number().positive().max(10_000_000),
  marketPricePerKg: z.coerce.number().nonnegative().optional(),
  qualityGrade: z.string().max(80).optional(),
  buyerName: z.string().max(120).optional(),
  harvestDate: z.string().datetime().optional(),
});
