import express from 'express';
import morgan from 'morgan';
import { config } from './config/env';
import { apiV1Router } from './routes';
import { errorHandler } from './middleware/errorHandler';
import { helmetMiddleware, corsMiddleware, requestIdMiddleware } from './middleware/security';
import { rateLimiters } from './middleware/rateLimiter';
import { optionalAuthenticateToken } from './middleware/auth';
import { prisma, checkDatabaseConnection } from './config/db';
import { cacheStore } from './config/redis';
import { logger } from './utils/logger';
import { initAgriculturalScheduledJobs } from './services/jobs.service';

const app = express();

// Configure proxy trust for production reverse proxies (Nginx, Traefik, Cloudflare)
app.set('trust proxy', 1);

// Enterprise HTTP Security & Request Context
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(requestIdMiddleware);

// Strict Body Parsers with 10MB Payload Limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request Logging
if (!config.isTest) {
  app.use(morgan(config.isProduction ? 'combined' : 'dev'));
}

// Liveness & Readiness Health Probes
app.get('/health/live', (req, res) => {
  res.status(200).json({
    status: 'LIVE',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/health/ready', async (req, res) => {
  const dbHealth = await checkDatabaseConnection();
  const redisHealthy = await cacheStore.ping().then(() => true).catch(() => false);

  const isHealthy = dbHealth.connected;
  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json({
    status: isHealthy ? 'READY' : 'DEGRADED',
    services: {
      database: {
        status: dbHealth.connected ? 'CONNECTED' : 'DISCONNECTED',
        latencyMs: dbHealth.latencyMs,
        error: dbHealth.error,
      },
      cache: {
        status: redisHealthy ? 'CONNECTED' : 'DEGRADED_IN_MEMORY',
        isDistributed: cacheStore.isDistributed(),
      },
    },
    timestamp: new Date().toISOString(),
  });
});

// Root Service Metadata
app.get('/', (req, res) => {
  res.json({
    service: 'AgroAI Enterprise Agricultural Intelligence Platform API',
    status: 'online',
    version: '2.4.0',
    runtime: 'Node.js + TypeScript (Zero Python ML)',
    endpoints: {
      api_v1: '/api/v1',
      health_liveness: '/health/live',
      health_readiness: '/health/ready',
    },
  });
});

// Apply Optional Auth & General Rate Limiting & Mount API v1 Routes
app.use('/api/v1', optionalAuthenticateToken, rateLimiters.generalApi, apiV1Router);
app.use('/api', optionalAuthenticateToken, rateLimiters.generalApi, apiV1Router);

// Centralized Error Handling
app.use(errorHandler);

const server = app.listen(config.PORT, () => {
  logger.info(`[AgroAI API] Production Server listening on http://localhost:${config.PORT} (PID: ${process.pid})`, {
    nodeEnv: config.NODE_ENV,
    port: config.PORT,
  });

  // Activate Background Agricultural Schedulers & Live Data Workers
  initAgriculturalScheduledJobs();
});

// Graceful Shutdown Lifecycle Handler
async function gracefulShutdown(signal: string) {
  logger.info(`[AgroAI API] ${signal} signal received, initiating graceful teardown...`);

  server.close(async () => {
    logger.info('[AgroAI API] HTTP server connections closed.');
    try {
      await prisma.$disconnect();
      logger.info('[AgroAI API] PostgreSQL database pool disconnected.');
      await cacheStore.disconnect();
      logger.info('[AgroAI API] Cache connections closed.');
      process.exit(0);
    } catch (err: any) {
      logger.error('[AgroAI API] Error during graceful shutdown', { error: err.message });
      process.exit(1);
    }
  });

  // Force termination if connections hang past 10 seconds
  setTimeout(() => {
    logger.error('[AgroAI API] Forced shutdown due to connection timeout.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;
