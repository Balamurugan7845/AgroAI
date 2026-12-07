import { z } from 'zod';

export const voiceChatSchema = z.object({
  message: z.string().min(1, 'Message is required').max(2000, 'Message cannot exceed 2000 characters'),
  language: z.enum(['auto', 'en', 'ta', 'tanglish']).optional().default('auto'),
  voice_preference: z.enum(['female', 'male']).optional().default('female'),
  speaking_rate: z.number().min(0.5).max(2.0).optional().default(1.0),
  farm_id: z.string().optional(),
  plot_id: z.string().optional(),
  previous_language: z.enum(['en', 'ta', 'tanglish', 'mixed']).optional(),
  synthesize_audio: z.boolean().optional().default(true),
});

export const voiceSynthesizeSchema = z.object({
  text: z.string().min(1, 'Text to synthesize is required').max(2500, 'Text cannot exceed 2500 characters'),
  language: z.enum(['en', 'ta', 'tanglish', 'mixed']).optional().default('en'),
  voice_preference: z.enum(['female', 'male']).optional().default('female'),
  voice_id: z.string().optional(),
  model_id: z.string().optional(),
  speaking_rate: z.number().min(0.5).max(2.0).optional().default(1.0),
});

