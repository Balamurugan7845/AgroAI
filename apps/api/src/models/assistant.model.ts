export interface AssistantChatRequestDTO {
  message: string;
  language?: string;
  voice_preference?: string;
  speaking_rate?: number;
  farm_id?: string;
  plot_id?: string;
}

export interface AssistantChatResponseDTO {
  answer: string;
  reply: string;
  displayText?: string;
  speech_text: string;
  speechText?: string;
  audio_base64?: string;
  audioBase64?: string;
  audio_format?: string;
  voice_id?: string;
  model_id?: string;
  sources: string[];
  citations: string[];
  provider_used?: string;
  model_used?: string;
  fallback_triggered?: boolean;
  fallback_reason?: string;
  language: string;
  detected_language: string;
  detectedLanguage?: string;
  pending_action?: any;
  timestamp: string;
}

export interface ActionDecisionRequestDTO {
  confirmation_token: string;
  confirmed: boolean;
}

