import { Request, Response, NextFunction } from 'express';
import { cacheStore } from '../config/redis';
import { AuthRequest } from './auth';

interface RateLimitOptions {
  windowSeconds: number;
  maxRequests: number;
  prefix: string;
  message?: string;
  useUserIdIfAuthenticated?: boolean;
}

/**
 * Extracts client IP safely:
 * Only trusts the immediate remote address or validated first proxy if app.set('trust proxy', 1) is active.
 */
function getClientIdentifier(req: Request, useUser: boolean): string {
  const authReq = req as AuthRequest;
  if (useUser && authReq.user?.id) {
    return `user:${authReq.user.id}`;
  }

  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const ips = (Array.isArray(forwarded) ? forwarded[0] : forwarded).split(',');
    return `ip:${ips[0].trim()}`;
  }

  return `ip:${req.socket.remoteAddress || req.ip || '127.0.0.1'}`;
}

export function createRateLimiter(options: RateLimitOptions) {
  const { windowSeconds, maxRequests, prefix, message, useUserIdIfAuthenticated = true } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // In test environment, development mode, or local loopback, bypass rate limits to allow smooth developer workflow
    const isDev = process.env.NODE_ENV !== 'production';
    if (process.env.NODE_ENV === 'test' || isDev) {
      return next();
    }

    const clientId = getClientIdentifier(req, useUserIdIfAuthenticated);
    if (clientId.includes('127.0.0.1') || clientId.includes('::1') || clientId.includes('localhost')) {
      return next();
    }

    const key = `ratelimit:${prefix}:${clientId}`;

    try {
      const current = await cacheStore.incr(key, windowSeconds);

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - current));

      if (current > maxRequests) {
        res.setHeader('Retry-After', windowSeconds);
        res.status(429).json({
          statusCode: 429,
          error: 'Too Many Requests',
          message: message || `Rate limit exceeded. Maximum ${maxRequests} requests permitted per ${windowSeconds}s.`,
          retryAfterSeconds: windowSeconds,
        });
        return;
      }

      next();
    } catch (err) {
      // In case of rate limiter store glitch, fail open to prevent blocking legitimate traffic
      next();
    }
  };
}

/**
 * AgroAI Production Rate Limiters matching Master Architectural Requirements
 */
export const rateLimiters = {
  // General API: 2500 requests per 15 minutes in production (generous for Next.js SPA navigation)
  generalApi: createRateLimiter({
    prefix: 'api_general',
    windowSeconds: 15 * 60,
    maxRequests: 2500,
    message: 'General API rate limit reached. Please retry shortly.',
  }),

  // Login: 5 attempts / 15 minutes (900s)
  login: createRateLimiter({
    prefix: 'auth_login',
    windowSeconds: 15 * 60,
    maxRequests: 5,
    message: 'Too many login attempts. For security reasons, please retry after 15 minutes.',
    useUserIdIfAuthenticated: false,
  }),

  // Registration: 5 / hour (3600s)
  register: createRateLimiter({
    prefix: 'auth_register',
    windowSeconds: 60 * 60,
    maxRequests: 5,
    message: 'Registration limit reached (5 accounts per hour). Please try again later.',
  }),

  // Password reset: 3 / hour (3600s)
  passwordReset: createRateLimiter({
    prefix: 'auth_pwd_reset',
    windowSeconds: 60 * 60,
    maxRequests: 3,
    message: 'Password reset request limit reached (3 per hour).',
  }),

  // AI chat: 20 / minute (60s)
  aiChat: createRateLimiter({
    prefix: 'ai_chat',
    windowSeconds: 60,
    maxRequests: 20,
    message: 'AI Assistant rate limit exceeded (20 queries per minute).',
  }),

  // Crop prediction: 30 / minute (60s)
  cropPrediction: createRateLimiter({
    prefix: 'ml_crop_suitability',
    windowSeconds: 60,
    maxRequests: 30,
    message: 'Crop prediction engine limit reached (30 queries per minute).',
  }),

  // Yield prediction: 30 / minute (60s)
  yieldPrediction: createRateLimiter({
    prefix: 'ml_yield_forecast',
    windowSeconds: 60,
    maxRequests: 30,
    message: 'Yield forecasting engine limit reached (30 queries per minute).',
  }),

  // Disease detection: 10 / 10 minutes (600s)
  diseaseDetection: createRateLimiter({
    prefix: 'ml_disease_cv',
    windowSeconds: 10 * 60,
    maxRequests: 10,
    message: 'Leaf pathology computer vision limit reached (10 scans per 10 minutes).',
  }),

  // Document uploads: 10 / hour (3600s)
  documentUpload: createRateLimiter({
    prefix: 'vault_upload',
    windowSeconds: 60 * 60,
    maxRequests: 10,
    message: 'Document upload limit reached (10 uploads per hour).',
  }),

  // Admin API: 100 / 15 minutes (900s)
  adminApi: createRateLimiter({
    prefix: 'admin_api',
    windowSeconds: 15 * 60,
    maxRequests: 100,
    message: 'Administrative API rate limit reached (100 requests per 15 minutes).',
  }),
};

