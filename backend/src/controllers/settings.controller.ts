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
              language: 'ta',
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
      const updated = await prisma.userPreference.upsert({
        where: { userId },
        update: {
          theme: data.theme,
          accentColor: data.accentColor,
          language: data.language,
          notifyWeather: data.notifyWeather !== undefined ? Boolean(data.notifyWeather) : undefined,
          notifyMarketPrice: data.notifyMarketPrice !== undefined ? Boolean(data.notifyMarketPrice) : undefined,
          notifyGovSchemes: data.notifyGovSchemes !== undefined ? Boolean(data.notifyGovSchemes) : undefined,
        },
        create: {
          userId,
          theme: data.theme || 'light',
          accentColor: data.accentColor || 'forest',
          language: data.language || 'ta',
          notifyWeather: Boolean(data.notifyWeather ?? true),
          notifyMarketPrice: Boolean(data.notifyMarketPrice ?? true),
          notifyGovSchemes: Boolean(data.notifyGovSchemes ?? true),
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

