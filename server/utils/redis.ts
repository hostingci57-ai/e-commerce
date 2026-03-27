import Redis from 'ioredis'

let _redis: Redis | null = null

/**
 * ioredis singleton
 * Uses useRuntimeConfig for connection URL
 */
export function useRedis(): Redis {
  if (_redis) return _redis

  const config = useRuntimeConfig()

  _redis = new Redis(config.redisUrl, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000)
      return delay
    },
    lazyConnect: true,
  })

  _redis.on('error', (err) => {
    console.error('[Redis] Connection error:', err.message)
  })

  _redis.on('connect', () => {
    console.log('[Redis] Connected')
  })

  return _redis
}
