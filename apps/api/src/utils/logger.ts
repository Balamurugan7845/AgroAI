/**
 * AgroAI Enterprise Structured Logger
 * Emits JSON logs in production, colored logs in development.
 * Automatically redacts sensitive farmer and authentication data.
 */

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'accesstoken',
  'authorization',
  'secret',
  'jwtsecret',
  'aadhaarnumber',
  'aadhaar',
  'apikey',
  'privatekey',
  'creditcard',
  'bankaccount',
]);

function redactSensitiveData(obj: any, depth = 0): any {
  if (depth > 5 || obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => redactSensitiveData(item, depth + 1));
  }

  const sanitized: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase().replace(/[^a-z]/g, '');
    if (SENSITIVE_KEYS.has(lowerKey)) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof val === 'object' && val !== null) {
      sanitized[key] = redactSensitiveData(val, depth + 1);
    } else {
      sanitized[key] = val;
    }
  }
  return sanitized;
}

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

class Logger {
  private isProduction = process.env.NODE_ENV === 'production';

  private log(level: LogLevel, message: string, meta?: Record<string, any>) {
    const timestamp = new Date().toISOString();
    const cleanMeta = meta ? redactSensitiveData(meta) : undefined;

    if (this.isProduction) {
      const payload: Record<string, any> = {
        timestamp,
        level,
        service: 'agroai-api',
        message,
        ...cleanMeta,
      };
      const stream = level === 'error' ? process.stderr : process.stdout;
      stream.write(JSON.stringify(payload) + '\n');
    } else {
      const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
      if (level === 'error') {
        console.error(prefix, message, cleanMeta || '');
      } else if (level === 'warn') {
        console.warn(prefix, message, cleanMeta || '');
      } else {
        console.log(prefix, message, cleanMeta || '');
      }
    }
  }

  info(message: string, meta?: Record<string, any>) {
    this.log('info', message, meta);
  }

  warn(message: string, meta?: Record<string, any>) {
    this.log('warn', message, meta);
  }

  error(message: string, meta?: Record<string, any>) {
    this.log('error', message, meta);
  }

  debug(message: string, meta?: Record<string, any>) {
    if (process.env.DEBUG === 'true' || !this.isProduction) {
      this.log('debug', message, meta);
    }
  }
}

export const logger = new Logger();

