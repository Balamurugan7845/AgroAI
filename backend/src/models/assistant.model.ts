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
  speech_text: string;
  sources: string[];
  citations: string[];
  provider_used?: string;
  model_used?: string;
  fallback_triggered?: boolean;
  fallback_reason?: string;
  language: string;
  detected_language: string;
  pending_action?: any;
  timestamp: string;
}

export interface ActionDecisionRequestDTO {
  confirmation_token: string;
  confirmed: boolean;
}

