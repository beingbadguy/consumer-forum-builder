import { NextResponse } from 'next/server';

interface RateLimitBucket {
  timestamps: number[];
  resetAt: number;
}

export interface RateLimitOptions {
  /** Maximum number of requests allowed inside the window. */
  limit: number;
  /** Sliding window duration in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __consumerMitraRateLimits?: Map<string, RateLimitBucket>;
};

const buckets: Map<string, RateLimitBucket> =
  globalForRateLimit.__consumerMitraRateLimits ?? new Map<string, RateLimitBucket>();

if (!globalForRateLimit.__consumerMitraRateLimits) {
  globalForRateLimit.__consumerMitraRateLimits = buckets;
}

function pruneExpiredBuckets(now: number): void {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now || bucket.timestamps.length === 0) {
      buckets.delete(key);
    }
  }
}

/**
 * Checks and records a request against a sliding-window rate limit bucket.
 */
export function checkRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const windowStart = now - options.windowMs;

  pruneExpiredBuckets(now);

  const existing = buckets.get(key);
  const recent = existing ? existing.timestamps.filter((ts) => ts > windowStart) : [];

  if (recent.length >= options.limit) {
    const oldestInWindow = recent[0];
    const resetAt = oldestInWindow + options.windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

    buckets.set(key, { timestamps: recent, resetAt });
    return {
      allowed: false,
      limit: options.limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  const resetAt = recent[0] + options.windowMs;
  buckets.set(key, { timestamps: recent, resetAt });

  return {
    allowed: true,
    limit: options.limit,
    remaining: Math.max(0, options.limit - recent.length),
    resetAt,
    retryAfterSeconds: 0,
  };
}

/**
 * Extracts a normalized client IP address from request headers.
 */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  return 'local';
}

/**
 * Builds standard rate-limit response headers.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers['Retry-After'] = String(result.retryAfterSeconds);
  }
  return headers;
}

/**
 * Returns a standardized 429 Too Many Requests JSON response.
 */
export function rateLimitResponse(
  result: RateLimitResult,
  message = 'Too many attempts. Please wait a moment and try again.'
): NextResponse {
  return NextResponse.json(
    {
      error: message,
      retryAfterSeconds: result.retryAfterSeconds,
    },
    {
      status: 429,
      headers: rateLimitHeaders(result),
    }
  );
}
