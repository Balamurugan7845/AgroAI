import { Router } from 'express';
import { optionalAuthenticateToken } from '../../middleware/auth';
import { rateLimiters } from '../../middleware/rateLimiter';
import { VoiceController } from './voice.controller';

export const voiceRouter = Router();

// Public config
voiceRouter.get('/config', VoiceController.getConfig);

// Voice Chat (with optional auth for personalized plot data)
voiceRouter.post('/chat', optionalAuthenticateToken, rateLimiters.aiChat, VoiceController.chat);

// Voice Synthesize (Standalone TTS)
voiceRouter.post('/synthesize', optionalAuthenticateToken, rateLimiters.generalApi, VoiceController.synthesize);

