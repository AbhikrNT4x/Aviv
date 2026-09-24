/**
 * In-memory rate limiter for server-side endpoints.
 *
 * Works for single-process Node.js deployment (Vercel, Railway, etc.).
 * For edge/serverless with multiple instances, replace the Map with a
 * Redis/KV store (e.g. Vercel KV or Upstash).
 */

interface RateLimitEntry {
	count: number;
	resetAt: number; // epoch ms
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes to prevent memory growth
setInterval(
	() => {
		const now = Date.now();
		for (const [key, entry] of store.entries()) {
			if (now > entry.resetAt) store.delete(key);
		}
	},
	5 * 60 * 1000
);

export interface RateLimitResult {
	allowed: boolean;
	remaining: number;
	retryAfterSeconds: number;
}

/**
 * Check and increment a rate limit counter.
 *
 * @param key       Unique key (e.g. IP address or user ID)
 * @param limit     Max requests allowed in the window
 * @param windowMs  Window duration in milliseconds
 */
export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
	const now = Date.now();
	const entry = store.get(key);

	if (!entry || now > entry.resetAt) {
		// First request or window expired - reset
		store.set(key, { count: 1, resetAt: now + windowMs });
		return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
	}

	if (entry.count >= limit) {
		const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
		return { allowed: false, remaining: 0, retryAfterSeconds };
	}

	entry.count++;
	return { allowed: true, remaining: limit - entry.count, retryAfterSeconds: 0 };
}

/**
 * Pre-configured rate limit rules:
 * - login: 5 attempts per IP per 15 minutes (brute-force protection)
 * - upload: 20 files per user per hour
 * - save: 60 saves per user per hour
 */
export const RateLimits = {
	login: (ip: string) => checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000),
	signup: (ip: string) => checkRateLimit(`signup:${ip}`, 5, 30 * 60 * 1000),
	upload: (userId: string) => checkRateLimit(`upload:${userId}`, 20, 60 * 60 * 1000),
	save: (userId: string) => checkRateLimit(`save:${userId}`, 60, 60 * 60 * 1000),
	download: (ip: string) => checkRateLimit(`download:${ip}`, 10, 10 * 60 * 1000)
} as const;
