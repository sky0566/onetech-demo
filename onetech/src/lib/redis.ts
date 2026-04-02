/**
 * [INPUT]:  REDIS_URL from environment
 * [OUTPUT]: Redis client instance
 * [POS]:    Global Redis access point for caching, sessions, queues
 * [PROTOCOLS]:
 * 1. Use this singleton — never create Redis connections elsewhere.
 * 2. Falls back gracefully if Redis is unavailable.
 */
import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(): Redis {
  const url = process.env.REDIS_URL || "redis://localhost:6379";
  return new Redis(url, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });
}

export const redis = globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}
