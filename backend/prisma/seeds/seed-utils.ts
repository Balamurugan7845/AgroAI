import crypto from 'crypto';

/**
 * Deterministic PRNG (Linear Congruential Generator)
 */
export class DeterministicRandom {
  private state: number;

  constructor(seed = 42) {
    this.state = seed % 2147483647;
    if (this.state <= 0) this.state += 2147483646;
  }

  next(): number {
    this.state = (this.state * 16807) % 2147483647;
    return (this.state - 1) / 2147483646;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  rangeInt(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  sample<T>(arr: T[], count: number): T[] {
    const copy = [...arr];
    const result: T[] = [];
    const n = Math.min(count, copy.length);
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(this.next() * copy.length);
      result.push(copy.splice(idx, 1)[0]);
    }
    return result;
  }
}

/**
 * Generate a deterministic RFC 4122 v4 compliant UUID from a seed string
 */
export function deterministicUUID(key: string): string {
  const hash = crypto.createHash('sha256').update(key).digest('hex');
  return [
    hash.substring(0, 8),
    hash.substring(8, 12),
    '4' + hash.substring(13, 16), // version 4
    ((parseInt(hash.substring(16, 17), 16) & 0x3) | 0x8).toString(16) + hash.substring(17, 20), // variant
    hash.substring(20, 32),
  ].join('-');
}

/**
 * Hash password matching AuthService.verifyPassword (scrypt$salt$hexKey)
 */
export async function hashSeedPassword(password: string): Promise<string> {
  const salt = 'agroai_dev_salt_2026';
  const key = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
  return `scrypt$${salt}$${key.toString('hex')}`;
}

/**
 * Formatting date helper (YYYY-MM-DD)
 */
export function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

