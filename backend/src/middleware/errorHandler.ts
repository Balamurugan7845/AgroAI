import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';
import { config } from '../config/env';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const requestId = (req.headers['x-request-id'] as string) || undefined;
  const statusCode = err.status || err.statusCode || (err.name === 'ResourceOwnershipError' ? 403 : 500);
  const isProd = config.isProduction;

  logger.error(`API Error: ${req.method} ${req.originalUrl}`, {
    requestId,
    statusCode,
    name: err.name,
    message: err.message,
    stack: isProd ? undefined : err.stack,
  });

  if (err instanceof ZodError) {
    res.status(400).json({
      statusCode: 400,
      error: 'Validation Error',
      requestId,
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  const clientMessage =
    statusCode >= 500 && isProd
      ? 'An unexpected error occurred while processing your agricultural request.'
      : err.message || 'Internal Server Error';

  res.status(statusCode).json({
    statusCode,
    error: err.name || 'Error',
    message: clientMessage,
    requestId,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
}
