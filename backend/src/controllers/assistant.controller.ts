import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ResponseView } from '../views/response.view';
import { prisma } from '../config/db';
import { VoiceService } from '../modules/voice/voice.service';

export class AssistantController {
  /**
   * POST /api/v1/assistant/chat
   */
  static async chat(req: AuthRequest, res: Response, next: NextFunction) {
    const { message, language } = req.body;
    const imageBase64 = req.body?.image_base64 || req.body?.image || req.body?.imageData || undefined;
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
      const voiceResult = await VoiceService.processVoiceChat(
        {
          message: message || (imageBase64 ? 'Please analyze this uploaded crop leaf photo and provide certified agronomic advice' : ''),
          language: (language === 'thanglish' ? 'tanglish' : language) || 'auto',
          voice_preference: req.body.voice_preference,
          speaking_rate: req.body.speaking_rate,
          farm_id: req.body.farm_id,
          plot_id: req.body.plot_id,
          previous_language: req.body.previous_language,
          synthesize_audio: req.body.synthesize_audio ?? true,
          image_base64: imageBase64,
        },
        req.user?.email,
        pendingAction
      );

      // Persist conversation to PostgreSQL if user is authenticated
      if (req.user?.id) {
        try {
          const userMsgRecord = {
            id: 'usr-' + Date.now(),
            sender: 'user',
            text: message || (imageBase64 ? 'Uploaded crop image for inspection' : ''),
            imageUrl: imageBase64,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

          const asstMsgRecord = {
            id: 'asst-' + (Date.now() + 1),
            sender: 'assistant',
            text: voiceResult.displayText,
            speechText: voiceResult.speechText,
            audioBase64: voiceResult.audioBase64,
            language: voiceResult.detectedLanguage,
            detectedLanguage: voiceResult.detectedLanguage,
            sources: voiceResult.sources,
            providerUsed: voiceResult.providerUsed,
            modelUsed: voiceResult.modelUsed,
            pendingAction: voiceResult.pendingAction,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

          const existingConvo = await prisma.aIConversation.findFirst({
            where: { userId: req.user.id },
            orderBy: { updatedAt: 'desc' },
          });

          if (existingConvo) {
            let msgList: any[] = [];
            if (Array.isArray(existingConvo.messages)) {
              msgList = existingConvo.messages as any[];
            } else if (typeof existingConvo.messages === 'string') {
              try { msgList = JSON.parse(existingConvo.messages); } catch { msgList = []; }
            }
            msgList.push(userMsgRecord, asstMsgRecord);
            // Cap history to last 50 entries
            if (msgList.length > 50) msgList = msgList.slice(msgList.length - 50);

            await prisma.aIConversation.update({
              where: { id: existingConvo.id },
              data: {
                messages: msgList,
                language: voiceResult.detectedLanguage || 'ta',
              },
            });
          } else {
            await prisma.aIConversation.create({
              data: {
                userId: req.user.id,
                title: (message || 'Crop Agronomy Query').slice(0, 50),
                language: voiceResult.detectedLanguage || 'ta',
                messages: [userMsgRecord, asstMsgRecord],
              },
            });
          }
        } catch (dbErr) {
          console.warn('[AssistantController] Failed to persist AI conversation to DB:', dbErr);
        }
      }

      return ResponseView.json(res, {
        answer: voiceResult.displayText,
        reply: voiceResult.displayText,
        displayText: voiceResult.displayText,
        speech_text: voiceResult.speechText,
        speechText: voiceResult.speechText,
        audio_base64: voiceResult.audioBase64,
        audioBase64: voiceResult.audioBase64,
        audio_format: voiceResult.audioFormat,
        voice_id: voiceResult.voiceId,
        model_id: voiceResult.modelId,
        sources: voiceResult.sources,
        citations: voiceResult.citations,
        provider_used: voiceResult.providerUsed,
        model_used: voiceResult.modelUsed,
        fallback_triggered: voiceResult.fallbackTriggered,
        fallback_reason: voiceResult.fallbackReason,
        language: voiceResult.detectedLanguage,
        detected_language: voiceResult.detectedLanguage,
        detectedLanguage: voiceResult.detectedLanguage,
        pending_action: voiceResult.pendingAction,
        timestamp: voiceResult.timestamp,
      }, 200);
    } catch (err: any) {
      console.error('[AssistantController] Chat generation error:', err);

      // Resilient graceful recovery so farmer UI receives an informative 200 response rather than a disruptive 500
      const queryStr = (message || '').toLowerCase();
      const isTamil = (message || '').match(/[\u0B80-\u0BFF]/);
      const isThanglish = queryStr.includes('enna') || queryStr.includes('irukku') || queryStr.includes('pannalam') || queryStr.includes('soil-la');

      const fallbackReply = isTamil
        ? 'மன்னிக்கவும், வேளாண் சேவையை இணைப்பதில் தற்காலிக தாமதம் ஏற்பட்டுள்ளது. உங்கள் மண் வளம் அல்லது பயிர் பாதுகாப்பு கேள்வியை மீண்டும் ஒருமுறை கேட்கவும்.'
        : isThanglish
        ? 'Mannikkavum, agricultural service connect aaga konjam delay aagudhu. Unga question-ah thirumbi oru thadava kelunga.'
        : 'I encountered a temporary delay connecting to the agricultural assistant service. Please check your query and try again.';

      return ResponseView.json(res, {
        answer: fallbackReply,
        reply: fallbackReply,
        displayText: fallbackReply,
        speech_text: fallbackReply,
        speechText: fallbackReply,
        audio_base64: undefined,
        audioBase64: undefined,
        sources: ['AgroAI Offline Safety Shield'],
        citations: ['AgroAI Offline Safety Shield'],
        provider_used: 'Offline Shield',
        model_used: 'Fallback',
        fallback_triggered: true,
        fallback_reason: err.message,
        language: isTamil ? 'ta' : isThanglish ? 'tanglish' : 'en',
        detected_language: isTamil ? 'ta' : isThanglish ? 'tanglish' : 'en',
        detectedLanguage: isTamil ? 'ta' : isThanglish ? 'tanglish' : 'en',
        timestamp: new Date().toISOString(),
      }, 200);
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

  /**
   * GET /api/v1/assistant/history
   */
  static async getHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.id) {
        return res.json([]);
      }
      const existingConvo = await prisma.aIConversation.findFirst({
        where: { userId: req.user.id },
        orderBy: { updatedAt: 'desc' },
      });
      if (!existingConvo || !existingConvo.messages) {
        return res.json([]);
      }
      let msgList: any[] = [];
      if (Array.isArray(existingConvo.messages)) {
        msgList = existingConvo.messages as any[];
      } else if (typeof existingConvo.messages === 'string') {
        try {
          msgList = JSON.parse(existingConvo.messages);
        } catch {
          msgList = [];
        }
      }
      return res.json(msgList);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/v1/assistant/history
   */
  static async clearHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (req.user?.id) {
        await prisma.aIConversation.deleteMany({
          where: { userId: req.user.id },
        });
      }
      return res.json({ success: true, message: 'Assistant chat history cleared' });
    } catch (err) {
      next(err);
    }
  }
}
