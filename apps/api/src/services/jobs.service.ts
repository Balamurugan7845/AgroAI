import crypto from 'crypto';
import { Queue, Worker } from 'bullmq';
import { logger } from '../utils/logger';
import { config } from '../config/env';
import { DataSyncService } from './data-sync.service';

export interface BackgroundJob<T = any> {
  id: string;
  type: string;
  data: T;
  idempotencyKey?: string;
  attempts: number;
  maxAttempts: number;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  createdAt: Date;
  updatedAt: Date;
  error?: string;
}

type JobHandler<T = any> = (job: BackgroundJob<T>) => Promise<void>;

class JobQueueManager {
  private queue: BackgroundJob[] = [];
  private handlers = new Map<string, JobHandler>();
  private completedKeys = new Set<string>();
  private isProcessing = false;
  private intervalTimers: NodeJS.Timeout[] = [];
  private bullQueue: Queue | null = null;
  private bullWorker: Worker | null = null;

  constructor() {
    if (config.REDIS_URL && !config.isTest) {
      try {
        const redisUrl = new URL(config.REDIS_URL);
        const connection = {
          host: redisUrl.hostname,
          port: Number(redisUrl.port) || 6379,
          password: redisUrl.password || undefined,
          username: redisUrl.username || undefined,
          maxRetriesPerRequest: null as null,
        };
        this.bullQueue = new Queue('agroai-jobs', { connection });
        this.bullWorker = new Worker(
          'agroai-jobs',
          async (bullJob) => {
            const handler = this.handlers.get(bullJob.name);
            if (!handler) {
              throw new Error(`No handler registered for job type: ${bullJob.name}`);
            }
            const job: BackgroundJob = {
              id: bullJob.id || crypto.randomUUID(),
              type: bullJob.name,
              data: bullJob.data,
              attempts: bullJob.attemptsMade + 1,
              maxAttempts: bullJob.opts.attempts || 3,
              status: 'RUNNING',
              createdAt: new Date(bullJob.timestamp),
              updatedAt: new Date(),
            };
            await handler(job);
          },
          { connection, concurrency: 2 }
        );
        this.bullWorker.on('failed', (job, err) => {
          logger.error(`[BullMQ] Job ${job?.name} (${job?.id}) failed: ${err.message}`);
        });
        logger.info('[JobQueue] BullMQ persistent Redis queue initialized.');
      } catch (err: any) {
        logger.warn(`[JobQueue] BullMQ init failed, falling back to in-memory queue: ${err.message}`);
        this.bullQueue = null;
        this.bullWorker = null;
      }
    }
  }

  registerHandler<T>(type: string, handler: JobHandler<T>) {
    this.handlers.set(type, handler);
  }

  async enqueue<T>(type: string, data: T, options?: { maxAttempts?: number; idempotencyKey?: string }): Promise<string> {
    const idempotencyKey = options?.idempotencyKey || `${type}:${crypto.randomUUID()}`;

    if (this.bullQueue) {
      const bullJob = await this.bullQueue.add(type, data, {
        jobId: options?.idempotencyKey ? idempotencyKey.replace(/:/g, '_') : undefined,
        attempts: options?.maxAttempts || 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 100,
        removeOnFail: 200,
      });
      logger.info(`[BullMQ] Enqueued persistent job: ${type} (ID: ${bullJob.id})`);
      return String(bullJob.id || idempotencyKey);
    }

    // Skip duplicate jobs if idempotency key was already completed within the lifecycle
    if (this.completedKeys.has(idempotencyKey)) {
      logger.info(`[JobQueue] Skipping duplicate job execution for idempotency key: ${idempotencyKey}`);
      return idempotencyKey;
    }

    const job: BackgroundJob<T> = {
      id: crypto.randomUUID(),
      type,
      data,
      idempotencyKey,
      attempts: 0,
      maxAttempts: options?.maxAttempts || 3,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.queue.push(job);
    logger.info(`[JobQueue] Enqueued job: ${type} (ID: ${job.id})`);

    // Kick off worker processing asynchronously
    setImmediate(() => this.processNext());
    return job.id;
  }

  private async processNext() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    const job = this.queue.shift();
    if (!job) {
      this.isProcessing = false;
      return;
    }

    const handler = this.handlers.get(job.type);
    if (!handler) {
      logger.error(`[JobQueue] No handler registered for job type: ${job.type}`);
      job.status = 'FAILED';
      job.error = `No handler registered for ${job.type}`;
      this.isProcessing = false;
      return;
    }

    job.status = 'RUNNING';
    job.attempts += 1;
    job.updatedAt = new Date();

    try {
      await handler(job);
      job.status = 'COMPLETED';
      if (job.idempotencyKey) {
        this.completedKeys.add(job.idempotencyKey);
      }
      logger.info(`[JobQueue] Successfully processed job ${job.type} (ID: ${job.id})`);
    } catch (err: any) {
      logger.error(`[JobQueue] Job ${job.type} failed on attempt ${job.attempts}/${job.maxAttempts}`, {
        jobId: job.id,
        error: err.message,
      });

      if (job.attempts < job.maxAttempts) {
        // Exponential backoff retry
        const backoffMs = Math.pow(2, job.attempts) * 1000;
        job.status = 'PENDING';
        setTimeout(() => {
          this.queue.push(job);
          this.processNext();
        }, backoffMs);
      } else {
        job.status = 'FAILED';
        job.error = err.message;
      }
    } finally {
      this.isProcessing = false;
      if (this.queue.length > 0) {
        setImmediate(() => this.processNext());
      }
    }
  }

  getQueueStatus() {
    return {
      pendingJobsCount: this.queue.length,
      registeredJobTypes: Array.from(this.handlers.keys()),
      completedKeysCount: this.completedKeys.size,
      activeSchedulersCount: this.intervalTimers.length,
    };
  }

  clearSchedulers() {
    for (const timer of this.intervalTimers) {
      clearInterval(timer);
    }
    this.intervalTimers = [];
  }

  addRecurringScheduler(name: string, intervalMs: number, onTick: () => Promise<void>) {
    logger.info(`[JobScheduler] Registering recurring task: ${name} (Interval: ${Math.round(intervalMs / 1000 / 60)} mins)`);
    const timer = setInterval(async () => {
      try {
        logger.info(`[JobScheduler] Executing scheduled tick for: ${name}`);
        await onTick();
      } catch (err: any) {
        logger.error(`[JobScheduler] Error during scheduled tick for ${name}: ${err.message}`);
      }
    }, intervalMs);

    // Don't prevent process termination
    timer.unref();
    this.intervalTimers.push(timer);
  }
}

export const jobQueue = new JobQueueManager();

/**
 * Initialize all Agricultural Data Ingestion & Live Sync Handlers
 */
export function initAgriculturalScheduledJobs() {
  // 1. Register Core Job Handlers
  jobQueue.registerHandler('SYNC_WEATHER', async () => {
    await DataSyncService.syncWeather();
  });

  jobQueue.registerHandler('SYNC_MARKET_PRICES', async () => {
    await DataSyncService.syncMarketPrices();
  });

  jobQueue.registerHandler('SYNC_CROP_STATISTICS', async () => {
    await DataSyncService.syncCropStatistics();
  });

  jobQueue.registerHandler('SYNC_SOIL_DATA', async () => {
    await DataSyncService.syncSoilData();
  });

  jobQueue.registerHandler('SYNC_GOVERNMENT_SCHEMES', async () => {
    await DataSyncService.syncGovernmentSchemes();
  });

  jobQueue.registerHandler('SYNC_ALL_DATA', async () => {
    await DataSyncService.syncAll();
  });

  // 2. Seed Default Registers & Trigger Initial Synchronization Asynchronously
  setImmediate(async () => {
    try {
      await DataSyncService.seedDefaultDataSources();
      logger.info('[JobScheduler] Official agricultural data sources registered successfully.');
    } catch (err: any) {
      logger.warn(`[JobScheduler] Startup data source seeding noticed: ${err.message}`);
    }
  });

  // 3. Register Recurring Background Tasks
  const weatherMs = (config.WEATHER_SYNC_INTERVAL_HOURS || 6) * 3600 * 1000;
  const marketMs = (config.MARKET_SYNC_INTERVAL_HOURS || 4) * 3600 * 1000;
  const cropMs = (config.CROP_STATS_SYNC_INTERVAL_HOURS || 24) * 3600 * 1000;
  const schemeMs = (config.SCHEMES_SYNC_INTERVAL_HOURS || 12) * 3600 * 1000;

  jobQueue.addRecurringScheduler('IMD Agromet Weather Sync', weatherMs, async () => {
    await jobQueue.enqueue('SYNC_WEATHER', {}, { idempotencyKey: `weather:${new Date().toISOString().slice(0, 13)}` });
  });

  jobQueue.addRecurringScheduler('AGMARKNET Mandi Price Sync', marketMs, async () => {
    await jobQueue.enqueue('SYNC_MARKET_PRICES', {}, { idempotencyKey: `mandi:${new Date().toISOString().slice(0, 13)}` });
  });

  jobQueue.addRecurringScheduler('DES Crop Statistics Sync', cropMs, async () => {
    await jobQueue.enqueue('SYNC_CROP_STATISTICS', {}, { idempotencyKey: `crops:${new Date().toISOString().slice(0, 10)}` });
  });

  jobQueue.addRecurringScheduler('TN Agrisnet Schemes Sync', schemeMs, async () => {
    await jobQueue.enqueue('SYNC_GOVERNMENT_SCHEMES', {}, { idempotencyKey: `schemes:${new Date().toISOString().slice(0, 10)}` });
  });

  logger.info('[JobScheduler] Agricultural background synchronization workers activated.');
}
