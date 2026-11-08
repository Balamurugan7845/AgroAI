import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

const soilTestSchema = z.object({
  farmId: z.string().optional(),
  plotId: z.string().optional(),
  ph: z.number().min(3).max(10),
  nitrogen: z.number().min(0),
  phosphorus: z.number().min(0),
  potassium: z.number().min(0),
  organicCarbon: z.number().default(0.5),
  ec: z.number().default(0.4),
  moisture: z.number().default(35),
  soilType: z.string().default('Clay Loam'),
});

// STCR stoichiometric fertilizer calculations
export function computeSTCR(targetYieldTonnes: number, soilN: number, soilP: number, soilK: number) {
  const reqN = Math.max(0, Math.round(4.4 * (targetYieldTonnes * 10) - 0.45 * soilN));
  const reqP = Math.max(0, Math.round(1.9 * (targetYieldTonnes * 10) - 0.38 * soilP));
  const reqK = Math.max(0, Math.round(2.6 * (targetYieldTonnes * 10) - 0.32 * soilK));

  const ureaKg = Math.round(reqN / 0.46);
  const dapKg = Math.round(reqP / 0.46);
  const mopKg = Math.round(reqK / 0.60);

  return {
    nutrientRequirementsKgHa: { nitrogen: reqN, phosphorus: reqP, potassium: reqK },
    commercialFertilizersKgHa: {
      urea: ureaKg,
      dap: dapKg,
      mop: mopKg,
    },
    splitSchedule: [
      { timing: 'Basal (at transplanting / sowing)', ureaPct: 25, dapPct: 100, mopPct: 50 },
      { timing: 'Active Tillering (20-25 DAT)', ureaPct: 50, dapPct: 0, mopPct: 0 },
      { timing: 'Panicle Initiation (40-45 DAT)', ureaPct: 25, dapPct: 0, mopPct: 50 },
    ],
  };
}

export class SoilController {
  /**
   * POST /api/v1/soil/analyze
   * Generate STCR Fertilizer & Soil Health Report
   */
  static async analyze(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = soilTestSchema.parse(req.body);
      const targetYield = 6.0;

      let phStatus = 'Optimal';
      let phAction = 'No amendment required.';
      if (data.ph < 6.0) {
        phStatus = 'Acidic';
        phAction = 'Apply agricultural lime (calcium carbonate) @ 500 kg/ha before basal harrowing.';
      } else if (data.ph > 8.0) {
        phStatus = 'Alkaline / Saline';
        phAction = 'Apply gypsum @ 1-2 tonnes/ha with green manure (Daincha) incorporation.';
      }

      const stcr = computeSTCR(targetYield, data.nitrogen, data.phosphorus, data.potassium);

      const report = {
        evaluatedAt: new Date().toISOString(),
        soilType: data.soilType,
        soilHealthSummary: {
          ph: { value: data.ph, status: phStatus, recommendation: phAction },
          nitrogen: { value: data.nitrogen, status: data.nitrogen < 200 ? 'Low' : data.nitrogen > 350 ? 'High' : 'Medium' },
          phosphorus: { value: data.phosphorus, status: data.phosphorus < 15 ? 'Low' : data.phosphorus > 30 ? 'High' : 'Medium' },
          potassium: { value: data.potassium, status: data.potassium < 140 ? 'Low' : data.potassium > 280 ? 'High' : 'Medium' },
          organicCarbon: { value: data.organicCarbon, status: data.organicCarbon < 0.5 ? 'Deficient' : 'Satisfactory' },
          ec: { value: data.ec, status: data.ec < 1.0 ? 'Non-Saline' : 'Saline Warning' },
        },
        stcrRecommendation: stcr,
        sustainabilityTips: [
          'Incorporate Daincha or Sunnhemp as green manure prior to puddling to enhance organic carbon.',
          'Adopt Alternate Wetting and Drying (AWD) water management to prevent soil denitrification.',
          'Use neem-coated urea exclusively to reduce leaching losses in permeable delta topsoils.',
        ],
      };

      if (data.farmId) {
        try {
          await prisma.soilTest.create({
            data: {
              farmId: data.farmId,
              plotId: data.plotId || null,
              ph: data.ph,
              nitrogenKgPerHa: data.nitrogen,
              phosphorusKgPerHa: data.phosphorus,
              potassiumKgPerHa: data.potassium,
              organicCarbonPercent: data.organicCarbon,
              electricalConductivityDsM: data.ec,
              soilType: data.soilType,
              labName: 'AgroAI Automated STCR Analyzer',
            },
          });
        } catch (e) {
          console.warn('Failed to persist soil test to database', e);
        }
      }

      res.json(report);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/soil/plots/:id/soil-records
   * Fetch real soil test records from PostgreSQL
   */
  static async getPlotSoilRecords(req: AuthRequest, res: Response) {
    try {
      const dbRecords = await prisma.soilTest.findMany({
        where: {
          OR: [
            { plotId: req.params.id },
            { id: req.params.id },
          ],
        },
        orderBy: { testedAt: 'desc' },
      });

      const mapped = dbRecords.map((r) => ({
        id: r.id,
        plot_id: r.plotId || req.params.id,
        test_date: r.testedAt ? new Date(r.testedAt).toISOString().split('T')[0] : null,
        ph: r.ph,
        nitrogen_kg_ha: r.nitrogenKgPerHa,
        phosphorus_kg_ha: r.phosphorusKgPerHa,
        potassium_kg_ha: r.potassiumKgPerHa,
        organic_carbon_pct: r.organicCarbonPercent,
        electrical_conductivity_ds_m: r.electricalConductivityDsM,
        lab_name: r.labName || 'Soil Testing Laboratory',
        sample_depth_cm: '0-15 cm (Topsoil)',
      }));
      return res.json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch soil records from database' });
    }
  }

  /**
   * POST /api/v1/soil/plots/:id/soil-records
   * Create and persist soil test to PostgreSQL
   */
  static async createPlotSoilRecord(req: AuthRequest, res: Response) {
    const { ph, nitrogen_kg_ha, phosphorus_kg_ha, potassium_kg_ha, organic_carbon_pct } = req.body;

    try {
      let farm = req.user?.id ? await prisma.farm.findFirst({ where: { userId: req.user.id } }) : null;
      if (!farm) {
        farm = await prisma.farm.findFirst();
      }
      if (!farm) {
        return res.status(400).json({ error: 'No active farm exists in database. Please create a farm first.' });
      }

      const created = await prisma.soilTest.create({
        data: {
          farmId: farm.id,
          plotId: String(req.params.id),
          ph: Number(ph) || 7.0,
          nitrogenKgPerHa: Number(nitrogen_kg_ha) || 0,
          phosphorusKgPerHa: Number(phosphorus_kg_ha) || 0,
          potassiumKgPerHa: Number(potassium_kg_ha) || 0,
          organicCarbonPercent: Number(organic_carbon_pct) || 0,
          electricalConductivityDsM: 0.4,
          soilType: 'Field Soil',
          labName: 'Farmer IoT Soil Sensor Kit',
        },
      });

      res.status(201).json({
        id: created.id,
        plot_id: created.plotId,
        test_date: created.testedAt ? new Date(created.testedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        ph: created.ph,
        nitrogen_kg_ha: created.nitrogenKgPerHa,
        phosphorus_kg_ha: created.phosphorusKgPerHa,
        potassium_kg_ha: created.potassiumKgPerHa,
        organic_carbon_pct: created.organicCarbonPercent,
        electrical_conductivity_ds_m: created.electricalConductivityDsM,
        lab_name: created.labName,
        sample_depth_cm: '0-15 cm',
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to save soil record to database' });
    }
  }
}
