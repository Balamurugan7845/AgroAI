import { generateChatResponse } from '../../services/llmService';
import { logger } from '../../utils/logger';
import {
  AgronomistResponse,
  VoiceChatRequestDTO,
  SupportedLanguage,
} from './voice.types';
import { LanguageDetectorService } from './language-detector.service';
import { SpeechFormatterService } from './speech-formatter.service';
import {
  ElevenLabsTTSService,
  DEFAULT_VOICES,
  DEFAULT_MODEL_ID,
} from './elevenlabs-tts.service';

export class VoiceService {
  /**
   * Complete Voice Agronomist interaction pipeline:
   * 1. Automatic language detection (English, Tamil, Thanglish, Mixed)
   * 2. Multilingual LLM generation matching the exact conversational language
   * 3. Separate displayText (for UI) and speechText (optimized for ElevenLabs)
   * 4. High-fidelity neural voice synthesis via ElevenLabs
   */
  static async processVoiceChat(
    dto: VoiceChatRequestDTO,
    userEmail?: string,
    pendingAction?: any
  ): Promise<AgronomistResponse> {
    const rawMessage = (dto.message || '').trim();

    // 1. Automatic Language Detection
    const detection = LanguageDetectorService.detect(
      rawMessage,
      dto.language,
      { previousLanguage: dto.previous_language }
    );
    const targetLanguage: SupportedLanguage = detection.detectedLanguage;

    logger.info('[VoiceService] Language detected', {
      language: targetLanguage,
      confidence: detection.confidence,
      reason: detection.reason,
      markers: detection.matchedThanglishMarkers,
    });

    // 2. Generate AI Agronomist response in the matching target language
    const aiResult = await generateChatResponse({
      message: rawMessage,
      language: targetLanguage,
      userEmail,
      imageBase64: dto.image_base64,
    });

    const displayText = aiResult.reply;

    // 3. Format separate speech text optimized for ElevenLabs
    const speechText = SpeechFormatterService.formatForSpeech(displayText, targetLanguage);

    const voiceId = ElevenLabsTTSService.getVoiceId(dto.voice_preference);
    const modelId = DEFAULT_MODEL_ID;

    let audioBase64: string | undefined = undefined;
    let audioFormat: string | undefined = undefined;
    let durationMs: number | undefined = undefined;

    // 4. Synthesize voice with ElevenLabs if requested
    if (dto.synthesize_audio !== false && ElevenLabsTTSService.isConfigured()) {
      try {
        const ttsResult = await ElevenLabsTTSService.synthesize({
          text: speechText,
          voiceId,
          modelId,
        });
        audioBase64 = ttsResult.audioBase64;
        audioFormat = ttsResult.mimeType;
        durationMs = ttsResult.durationEstimateMs;
      } catch (ttsErr: any) {
        logger.warn('[VoiceService] ElevenLabs TTS synthesis warning:', {
          error: ttsErr.message,
          targetLanguage,
        });
        // We gracefully continue without audioBase64 so text response is never lost
      }
    }

    return {
      displayText,
      speechText,
      detectedLanguage: targetLanguage,
      confidence: detection.confidence,
      voiceId,
      modelId,
      audioBase64,
      audioFormat,
      durationMs,
      providerUsed: aiResult.provider_used,
      modelUsed: aiResult.model_used,
      fallbackTriggered: aiResult.fallback_triggered,
      fallbackReason: aiResult.fallback_reason,
      sources: aiResult.citations,
      citations: aiResult.citations,
      pendingAction,
      timestamp: new Date().toISOString(),
    };
  }
}

