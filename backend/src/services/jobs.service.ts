import crypto from 'crypto';
import { logger } from '../utils/logger';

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

  registerHandler<T>(type: string, handler: JobHandler<T>) {
    this.handlers.set(type, handler);
  }

  async enqueue<T>(type: string, data: T, options?: { maxAttempts?: number; idempotencyKey?: string }): Promise<string> {
    const idempotencyKey = options?.idempotencyKey || `${type}:${crypto.randomUUID()}`;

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
    };
  }
}

export const jobQueue = new JobQueueManager();

