import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Upstash's REST client works over plain HTTPS — no persistent connection —
// which is what makes it safe to use from a serverless function, and it's
// backed by a single shared Redis instance, so limits are enforced correctly
// across every serverless instance handling your traffic (unlike an
// in-memory Map, which only sees requests that land on the same instance).
// Vercel's Marketplace integrations let you customize an env var prefix when
// connecting a storage resource to a project, which can produce names other
// than the plain "UPSTASH_REDIS_REST_URL" (e.g. a doubled "..._REDIS_URL", or
// the legacy Vercel KV names). Check the common variants so a naming choice
// made in the dashboard doesn't silently break rate limiting.
const URL_ENV_CANDIDATES = [
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_REDIS_URL",
  "REDIS_UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_KV_REST_API_URL",
  "KV_REST_API_URL",
];
const TOKEN_ENV_CANDIDATES = [
  "UPSTASH_REDIS_REST_TOKEN",
  "UPSTASH_REDIS_REST_REDIS_TOKEN",
  "REDIS_UPSTASH_REDIS_REST_TOKEN",
  // Deliberately NOT including *_READ_ONLY_TOKEN variants here — rate
  // limiting needs to write (increment counters), so it must use the
  // read-write token, never a read-only one.
  "UPSTASH_REDIS_REST_KV_REST_API_TOKEN",
  "KV_REST_API_TOKEN",
];

function firstDefinedUrl(names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    // Upstash integrations commonly also provision a TCP connection string
    // (rediss://...:6379) alongside the REST URL (https://...upstash.io)
    // under similarly-named variables. @upstash/redis needs the REST one —
    // checking the value's shape, not just whether the variable exists,
    // is what actually prevents grabbing the wrong one.
    if (value && value.startsWith("https://")) return value;
  }
  return undefined;
}

function firstDefinedToken(names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }
  return undefined;
}

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    const url = firstDefinedUrl(URL_ENV_CANDIDATES);
    const token = firstDefinedToken(TOKEN_ENV_CANDIDATES);
    if (!url || !token) {
      throw new Error(
        `Couldn't find Upstash Redis credentials. Checked env vars: ${URL_ENV_CANDIDATES.join(
          ", "
        )} (and the matching *_TOKEN names). Check your Vercel project's Environment Variables tab for the actual names your Upstash integration created, and either rename them to match or add the name to the candidate list in src/lib/rateLimit.ts.`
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