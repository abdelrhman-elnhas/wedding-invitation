import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Upstash's REST client works over plain HTTPS — no persistent connection —
// which is what makes it safe to use from a serverless function, and it's
// backed by a single shared Redis instance, so limits are enforced correctly
// across every serverless instance handling your traffic (unlike an
// in-memory Map, which only sees requests that land on the same instance).
let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) {
      throw new Error(
        "UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not set. Add an Upstash Redis integration via the Vercel Marketplace (or upstash.com directly) and copy its REST credentials into your environment variables."
      );
    }
    redis = new Redis({ url, token });
  }
  return redis;
}

type Window = `${number} ${"ms" | "s" | "m" | "h" | "d"}`;

const limiters = new Map<string, Ratelimit>();

function getLimiter(namespace: string, limit: number, window: Window): Ratelimit {
  const cacheKey = `${namespace}:${limit}:${window}`;
  let limiter = limiters.get(cacheKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(limit, window),
      analytics: false,
      prefix: `ratelimit:${namespace}`,
    });
    limiters.set(cacheKey, limiter);
  }
  return limiter;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfterMs: number;
}

/**
 * @param namespace logical bucket, e.g. "notes", "photos", "admin-login"
 * @param identifier unique per-requester key, e.g. a hashed IP
 * @param limit max requests allowed within the window
 * @param window Upstash duration string, e.g. "10 m", "15 m"
 */
export async function rateLimit(
  namespace: string,
  identifier: string,
  limit: number,
  window: Window
): Promise<RateLimitResult> {
  const limiter = getLimiter(namespace, limit, window);
  const result = await limiter.limit(identifier);
  return {
    success: result.success,
    remaining: result.remaining,
    retryAfterMs: Math.max(0, result.reset - Date.now()),
  };
}
