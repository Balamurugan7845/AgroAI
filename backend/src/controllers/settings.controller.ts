import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export class SettingsController {
  /**
   * GET /api/v1/settings
   */
  static async getSettings(req: AuthRequest, res: Response) {
    const userId = req.user?.id;
    try {
      if (userId) {
        let pref = await prisma.userPreference.findUnique({ where: { userId } });
        if (!pref) {
          pref = await prisma.userPreference.create({
            data: {
              userId,
              theme: 'light',
              accentColor: 'forest',
              language: 'en',
              notifyWeather: true,
              notifyMarketPrice: true,
              notifyGovSchemes: true,
            },
          });
        }
        return res.json(pref);
      }

      const firstPref = await prisma.userPreference.findFirst();
      if (firstPref) return res.json(firstPref);

      res.status(404).json({ error: 'User preferences not found in database' });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to load user preferences from database' });
    }
  }

  /**
   * PUT /api/v1/settings
   */
  static async updateSettings(req: AuthRequest, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const data = req.body;

    try {
      const updateData: Record<string, any> = {};
      if (data.theme !== undefined) updateData.theme = data.theme;
      if (data.accentColor !== undefined) updateData.accentColor = data.accentColor;
      if (data.language !== undefined) updateData.language = data.language;
      if (data.layoutDensity !== undefined) updateData.layoutDensity = data.layoutDensity;
      if (data.enableAnimations !== undefined) updateData.enableAnimations = Boolean(data.enableAnimations);
      if (data.landUnit !== undefined) updateData.landUnit = data.landUnit;
      if (data.dateFormat !== undefined) updateData.dateFormat = data.dateFormat;
      if (data.aiResponseDetail !== undefined) updateData.aiResponseDetail = data.aiResponseDetail;
      if (data.aiVoiceEnabled !== undefined) updateData.aiVoiceEnabled = Boolean(data.aiVoiceEnabled);
      if (data.notifyWeather !== undefined) updateData.notifyWeather = Boolean(data.notifyWeather);
      if (data.notifyCropHealth !== undefined) updateData.notifyCropHealth = Boolean(data.notifyCropHealth);
      if (data.notifyIrrigation !== undefined) updateData.notifyIrrigation = Boolean(data.notifyIrrigation);
      if (data.notifyHarvest !== undefined) updateData.notifyHarvest = Boolean(data.notifyHarvest);
      if (data.notifyMarketPrice !== undefined) updateData.notifyMarketPrice = Boolean(data.notifyMarketPrice);
      if (data.notifyMandiPrices !== undefined) updateData.notifyMarketPrice = Boolean(data.notifyMandiPrices);
      if (data.notifyGovSchemes !== undefined) updateData.notifyGovSchemes = Boolean(data.notifyGovSchemes);
      if (data.notifySchemes !== undefined) updateData.notifyGovSchemes = Boolean(data.notifySchemes);
      if (data.notifyDocExpiry !== undefined) updateData.notifyDocExpiry = Boolean(data.notifyDocExpiry);
      if (data.notifyAiAdvice !== undefined) updateData.notifyAiAdvice = Boolean(data.notifyAiAdvice);

      const updated = await prisma.userPreference.upsert({
        where: { userId },
        update: updateData,
        create: {
          userId,
          theme: data.theme || 'light',
          accentColor: data.accentColor || 'forest',
          language: data.language || 'en',
          layoutDensity: data.layoutDensity || 'comfortable',
          enableAnimations: Boolean(data.enableAnimations ?? true),
          landUnit: data.landUnit || 'acre',
          dateFormat: data.dateFormat || 'DD/MM/YYYY',
          aiResponseDetail: data.aiResponseDetail || 'detailed',
          aiVoiceEnabled: Boolean(data.aiVoiceEnabled ?? false),
          notifyWeather: Boolean(data.notifyWeather ?? true),
          notifyCropHealth: Boolean(data.notifyCropHealth ?? true),
          notifyIrrigation: Boolean(data.notifyIrrigation ?? true),
          notifyHarvest: Boolean(data.notifyHarvest ?? true),
          notifyMarketPrice: Boolean(data.notifyMandiPrices ?? data.notifyMarketPrice ?? true),
          notifyGovSchemes: Boolean(data.notifySchemes ?? data.notifyGovSchemes ?? true),
          notifyDocExpiry: Boolean(data.notifyDocExpiry ?? true),
          notifyAiAdvice: Boolean(data.notifyAiAdvice ?? true),
        },
      });

      return res.json({
        message: 'Settings updated and persisted successfully in database',
        settings: updated,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to update preferences in database' });
    }
  }
}

