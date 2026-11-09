import crypto from 'crypto';
import { config } from '../../config/env';
import { logger } from '../../utils/logger';
import { TTSOptions, TTSResult, VoiceGender } from './voice.types';

// In-memory audio response cache to minimize latency, API quota, and cost
const audioCache = new Map<string, { buffer: Buffer; mimeType: string; timestamp: number }>();
const MAX_CACHE_ENTRIES = 100;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Default verified voices
export const DEFAULT_VOICES = {
  female: config.ELEVENLABS_VOICE_FEMALE || 'EXAVITQu4vr4xnSDxMaL', // Sarah (pre-made, free-tier & multilingual compatible)
  male: config.ELEVENLABS_VOICE_MALE || 'JBFqnCBsd6RMkjVDRZzb',    // George (pre-made, free-tier & multilingual compatible)
};

export const DEFAULT_MODEL_ID = config.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

export class ElevenLabsTTSService {
  /**
   * Resolve voice ID from user gender preference or specific voice ID
   */
  static getVoiceId(preference?: VoiceGender | string): string {
    if (!preference) return DEFAULT_VOICES.female;
    if (preference === 'male') return DEFAULT_VOICES.male;
    if (preference === 'female') return DEFAULT_VOICES.female;
    return preference; // Explicit voice ID provided
  }

  /**
   * Synthesizes audio using ElevenLabs Text-to-Speech API
   */
  static async synthesize(options: TTSOptions): Promise<TTSResult> {
    const apiKey = config.ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY || '';
    if (!apiKey) {
      throw new Error('ElevenLabs API key is not configured.');
    }

    const voiceId = options.voiceId || DEFAULT_VOICES.female;
    const modelId = options.modelId || DEFAULT_MODEL_ID;

    // Sanitize and limit text length for fast response and quota safety
    const text = (options.text || '').trim().slice(0, 2500);
    if (!text) {
      throw new Error('Text to synthesize cannot be empty.');
    }

    // 1. Check cache
    const cacheKey = crypto
      .createHash('sha256')
      .update(`${voiceId}:${modelId}:${text}`)
      .digest('hex');

    const cached = audioCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return {
        audioBuffer: cached.buffer,
        audioBase64: cached.buffer.toString('base64'),
        mimeType: cached.mimeType,
        voiceId,
        modelId,
        durationEstimateMs: Math.max(1000, Math.round((text.length / 15) * 1000)),
        fromCache: true,
      };
    }

    const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const bodyPayload = {
      text,
      model_id: modelId,
      voice_settings: {
        stability: options.stability ?? 0.5,
        similarity_boost: options.similarityBoost ?? 0.75,
        style: options.style ?? 0.0,
        use_speaker_boost: options.useSpeakerBoost ?? true,
      },
    };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify(bodyPayload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        const errorText = await res.text().catch(() => '');
        logger.warn(`[ElevenLabsTTS] API responded with ${res.status}: ${errorText}`);

        // If free tier error with a library voice, fallback to pre-made Sarah
        if (res.status === 402 && voiceId !== DEFAULT_VOICES.female) {
          logger.info('[ElevenLabsTTS] Retrying with default pre-made voice Sarah...');
          return this.synthesize({ ...options, voiceId: DEFAULT_VOICES.female });
        }

        throw new Error(`ElevenLabs TTS failed (HTTP ${res.status}): ${errorText}`);
      }

      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const mimeType = 'audio/mpeg';

      // Store in memory cache
      if (audioCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = audioCache.keys().next().value;
        if (oldestKey) audioCache.delete(oldestKey);
      }
      audioCache.set(cacheKey, { buffer, mimeType, timestamp: Date.now() });

      return {
        audioBuffer: buffer,
        audioBase64: buffer.toString('base64'),
        mimeType,
        voiceId,
        modelId,
        durationEstimateMs: Math.max(1000, Math.round((text.length / 15) * 1000)),
        fromCache: false,
      };
    } catch (err: any) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        throw new Error('ElevenLabs TTS request timed out after 15 seconds.');
      }
      throw err;
    }
  }

  /**
   * Health check / validation of ElevenLabs configuration
   */
  static isConfigured(): boolean {
    const key = config.ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY || '';
    return Boolean(key && !key.startsWith('your_'));
  }
}

