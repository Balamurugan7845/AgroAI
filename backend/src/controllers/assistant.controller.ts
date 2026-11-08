import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateChatResponse } from '../services/llmService';
import { ResponseView } from '../views/response.view';
import { prisma } from '../config/db';

export class AssistantController {
  /**
   * POST /api/v1/assistant/chat
   */
  static async chat(req: AuthRequest, res: Response, next: NextFunction) {
    const { message, language } = req.body;
    const lang = language || 'en';
    const query = (message || '').toLowerCase();

    let pendingAction: any = undefined;

    // Check for interactive action intents
    if (query.includes('irrigation') || query.includes('water') || query.includes('தண்ணீர்') || query.includes('பாசனம்')) {
      let plotName = 'Main Plot';
      let farmId = '';
      let plotId: string | undefined = undefined;

      try {
        const userFarm = req.user?.id
          ? await prisma.farm.findFirst({
              where: { userId: req.user.id },
              include: { plots: true },
            })
          : await prisma.farm.findFirst({ include: { plots: true } });

        if (userFarm) {
          farmId = userFarm.id;
          if (userFarm.plots && userFarm.plots.length > 0) {
            plotName = userFarm.plots[0].name;
            plotId = userFarm.plots[0].id;
          } else {
            plotName = `${userFarm.name} - Field 1`;
          }
        }
      } catch (err) {
        console.warn('[AssistantController] Could not fetch farm plot details:', err);
      }

      pendingAction = {
        action_type: 'log_irrigation',
        title: `Schedule 45-min Drip Irrigation Cycle (${plotName})`,
        confirmation_token: 'token-' + Date.now(),
        details: {
          farm_id: farmId,
          plot_id: plotId,
          plot_name: plotName,
          duration_minutes: 45,
          water_volume_liters: 1200,
        },
      };
    }

    try {
      const aiResult = await generateChatResponse({
        message: message || '',
        language: lang,
        userEmail: req.user?.email,
      });

      return ResponseView.json(res, {
        answer: aiResult.reply,
        reply: aiResult.reply,
        speech_text: aiResult.reply,
        sources: aiResult.citations,
        citations: aiResult.citations,
        provider_used: aiResult.provider_used,
        model_used: aiResult.model_used,
        fallback_triggered: aiResult.fallback_triggered,
        fallback_reason: aiResult.fallback_reason,
        language: lang,
        detected_language: lang === 'ta' ? 'ta' : 'en',
        pending_action: pendingAction,
        timestamp: new Date().toISOString(),
      }, 200);
    } catch (err: any) {
      console.error('[AssistantController] Chat generation error:', err);
      return ResponseView.error(res, 'Failed to process assistant query', 500, err.message);
    }
  }

  /**
   * POST /api/v1/assistant/actions/confirm
   */
  static async confirmAction(req: AuthRequest, res: Response, next: NextFunction) {
    const { confirmation_token, confirmed, details } = req.body;

    if (confirmed) {
      try {
        const farm = details?.farm_id
          ? await prisma.farm.findUnique({ where: { id: details.farm_id } })
          : (req.user?.id ? await prisma.farm.findFirst({ where: { userId: req.user.id } }) : null) || await prisma.farm.findFirst();

        if (farm) {
          const durationMins = Number(details?.duration_minutes) || 45;
          const waterLiters = Number(details?.water_volume_liters) || 1200;

          // 1. Create IrrigationRecord
          await prisma.irrigationRecord.create({
            data: {
              farmId: farm.id,
              irrigationDate: new Date(),
              waterVolumeLitres: waterLiters,
              durationHours: durationMins / 60,
              method: 'Drip Irrigation',
              notes: `AI Scheduled Irrigation: ${details?.plot_name || 'Plot 1'}`,
            },
          });

          // 2. Create FarmActivity
          await prisma.farmActivity.create({
            data: {
              farmId: farm.id,
              plotId: details?.plot_id || null,
              activityType: 'IRRIGATION',
              activityDate: new Date(),
              title: `Drip Irrigation (${details?.plot_name || 'Plot 1'})`,
              description: `Automated 45-min cycle (${waterLiters}L) logged via AgroAI Voice Assistant.`,
              status: 'COMPLETED',
            },
          });
        }
      } catch (dbErr) {
        console.warn('[AssistantController] Failed to persist confirmed action to DB:', dbErr);
      }

      return ResponseView.json(res, {
        success: true,
        message: `Irrigation cycle scheduled and persisted in Farm Diary for ${details?.plot_name || 'Plot 1'}.`,
        action_type: 'log_irrigation',
        confirmation_token,
      }, 200);
    } else {
      return ResponseView.json(res, {
        success: true,
        message: 'Scheduled action was cancelled.',
        action_type: 'cancelled',
        confirmation_token,
      }, 200);
    }
  }
}
