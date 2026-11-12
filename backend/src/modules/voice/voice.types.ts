export type SupportedLanguage = 'en' | 'ta' | 'tanglish' | 'mixed';
export type LanguageMode = 'auto' | 'en' | 'ta' | 'tanglish';
export type VoiceGender = 'female' | 'male';

export interface LanguageDetectionResult {
  detectedLanguage: SupportedLanguage;
  confidence: number;
  tamilRatio: number;
  thanglishScore: number;
  matchedThanglishMarkers: string[];
  reason: string;
}

export interface ConversationLanguageContext {
  previousLanguage?: SupportedLanguage;
  messageHistoryCount?: number;
}

export interface AgronomistResponse {
  displayText: string;
  speechText: string;
  detectedLanguage: SupportedLanguage;
  confidence?: number;
  voiceId: string;
  modelId: string;
  audioBase64?: string;
  audioFormat?: string;
  durationMs?: number;
  providerUsed?: string;
  modelUsed?: string;
  fallbackTriggered?: boolean;
  fallbackReason?: string;
  sources?: string[];
  citations?: string[];
  pendingAction?: any;
  timestamp: string;
}

export interface VoiceChatRequestDTO {
  message: string;
  language?: LanguageMode;
  voice_preference?: VoiceGender;
  speaking_rate?: number;
  farm_id?: string;
  plot_id?: string;
  previous_language?: SupportedLanguage;
  synthesize_audio?: boolean;
  image_base64?: string;
}

export interface TTSOptions {
  text: string;
  voiceId?: string;
  modelId?: string;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  useSpeakerBoost?: boolean;
}

export interface TTSResult {
  audioBuffer: Buffer;
  audioBase64: string;
  mimeType: string;
  voiceId: string;
  modelId: string;
  durationEstimateMs: number;
  fromCache: boolean;
}

