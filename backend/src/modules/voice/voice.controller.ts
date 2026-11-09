import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { ResponseView } from '../../views/response.view';
import { VoiceService } from './voice.service';
import { ElevenLabsTTSService, DEFAULT_VOICES, DEFAULT_MODEL_ID } from './elevenlabs-tts.service';
import { SpeechFormatterService } from './speech-formatter.service';
import { SpeechRecognitionService } from './speech-recognition.service';
import { voiceChatSchema, voiceSynthesizeSchema } from './voice-validation';
import { prisma } from '../../config/db';

export class VoiceController {
  /**
   * POST /api/v1/voice/chat
   * Multilingual voice chat handling English, Tamil, Thanglish, and Mixed speech
   */
  static async chat(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const parsed = voiceChatSchema.parse(req.body);

      // Check for farm plot / action intent
      const query = (parsed.message || '').toLowerCase();
      let pendingAction: any = undefined;

      if (query.includes('irrigation') || query.includes('water') || query.includes('பாசனம்') || query.includes('தண்ணீர்') || query.includes('thanni')) {
        let plotName = 'Main Plot';
        let farmId = parsed.farm_id || '';
        let plotId: string | undefined = parsed.plot_id;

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
          // Non-critical action hydration error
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

      const result = await VoiceService.processVoiceChat(
        parsed,
        req.user?.email,
        pendingAction
      );

      return ResponseView.json(res, result, 200);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return ResponseView.error(res, 'Validation error in voice request', 400, err.errors);
      }
      return ResponseView.error(res, 'Failed to process voice assistant request', 500, err.message);
    }
  }

  /**
   * POST /api/v1/voice/synthesize
   * Standalone ElevenLabs speech synthesis
   */
  static async synthesize(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = voiceSynthesizeSchema.parse(req.body);
      const voiceId = parsed.voice_id || ElevenLabsTTSService.getVoiceId(parsed.voice_preference);
      const modelId = parsed.model_id || DEFAULT_MODEL_ID;

      const formattedText = SpeechFormatterService.formatForSpeech(parsed.text, parsed.language);

      const ttsResult = await ElevenLabsTTSService.synthesize({
        text: formattedText,
        voiceId,
        modelId,
      });

      // Stream audio directly if requested
      if (req.query.format === 'raw' || req.headers.accept?.includes('audio/')) {
        res.setHeader('Content-Type', ttsResult.mimeType);
        res.setHeader('Content-Length', ttsResult.audioBuffer.length);
        return res.send(ttsResult.audioBuffer);
      }

      return ResponseView.json(res, {
        success: true,
        speechText: formattedText,
        audioBase64: ttsResult.audioBase64,
        audioFormat: ttsResult.mimeType,
        voiceId,
        modelId,
        fromCache: ttsResult.fromCache,
        durationMs: ttsResult.durationEstimateMs,
      }, 200);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return ResponseView.error(res, 'Validation error in synthesize request', 400, err.errors);
      }
      return ResponseView.error(res, 'Speech synthesis failed', 500, err.message);
    }
  }

  /**
   * GET /api/v1/voice/config
   * Safe public configuration
   */
  static async getConfig(req: Request, res: Response) {
    const lang = (req.query.language as string) || 'en';
    const recognition = SpeechRecognitionService.getRecognitionLocale(lang);

    return ResponseView.json(res, {
      configured: ElevenLabsTTSService.isConfigured(),
      default_model: DEFAULT_MODEL_ID,
      voices: {
        female: { id: DEFAULT_VOICES.female, name: 'Sarah (Natural Neural Voice)' },
        male: { id: DEFAULT_VOICES.male, name: 'George (Authoritative Neural Voice)' },
      },
      supported_languages: ['en', 'ta', 'tanglish', 'mixed'],
      speech_recognition: recognition,
    }, 200);
  }
}

