import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { mlClient } from '../services/mlClient';
import { AuthRequest } from '../middleware/auth';

const diseaseDetectSchema = z.object({
  imageUrl: z.string().optional(),
  imageData: z.string().optional(), // base64
  cropHint: z.string().optional(),
  farmId: z.string().optional(),
});

export class DiseaseController {
  /**
   * POST /api/v1/disease/detect
   * AI-powered plant pathology diagnosis and PostgreSQL persistence
   */
  static async detect(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const cropHint = (req.body?.cropHint || req.body?.crop_hint || req.body?.crop || 'paddy').toLowerCase();
      let imageData = req.body?.imageData || req.body?.imageUrl || '';

      if ((req as any).file && (req as any).file.buffer) {
        const file = (req as any).file;
        imageData = `data:${file.mimetype || 'image/jpeg'};base64,${file.buffer.toString('base64')}`;
      }

      const result = await mlClient.detectPlantDisease(imageData, cropHint);

      // Persist diagnosis to PostgreSQL if farm exists
      try {
        const userFarm = req.body?.farmId
          ? await prisma.farm.findUnique({ where: { id: req.body.farmId } })
          : (req.user?.id ? await prisma.farm.findFirst({ where: { userId: req.user.id } }) : null);

        if (userFarm) {
          await prisma.diseaseDetection.create({
            data: {
              farmId: userFarm.id,
              imageUrl: imageData && imageData.length > 50 ? 'stored-scan://image-' + Date.now() : 'scan://leaf-scan',
              detectedDisease: result.disease_name_en || (result as any).detectedDisease || 'Unknown Pathogen',
              detectedDiseaseTa: result.disease_name_ta || (result as any).detectedDiseaseTa || 'கண்டறியப்படாத நோய்',
              crop: result.crop || cropHint || 'Paddy',
              confidence: Number(result.confidence_score || result.confidence) || 0.95,
              severity: result.severity || 'moderate',
              symptoms: result.symptoms_list || [result.symptoms],
              preventiveGuidance: result.preventive_guidance || [result.preventive_measures],
              recommendedChemicalTreatment: result.chemical_treatments || [result.chemical_treatment],
              recommendedOrganicTreatment: result.organic_treatments || [result.organic_treatment],
            },
          });
        }
      } catch (dbErr) {
        console.warn('[DiseaseController] Failed to persist disease detection to database:', dbErr);
      }

      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/disease/history
   * Retrieve past disease detection history from PostgreSQL
   */
  static async getHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return res.json([]);
      }
      const userFarm = await prisma.farm.findFirst({ where: { userId: req.user.id } });
      if (!userFarm) {
        return res.json([]);
      }

      const records = await prisma.diseaseDetection.findMany({
        where: { farmId: userFarm.id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      res.json(records);
    } catch (err) {
      next(err);
    }
  }
}
