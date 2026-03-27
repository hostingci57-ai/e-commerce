import Redis from 'ioredis'

let _redis: Redis | null = null
let _available = false

/**
 * ioredis singleton — graceful when Redis is unavailable
 * Returns null if Redis cannot connect
 */
export function useRedis(): Redis | null {
  if (_redis) return _available ? _redis : null

  const config = useRuntimeConfig()

  try {
    _redis = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        if (times > 3) return null // Stop retrying
        return Math.min(times * 200, 2000)
      },
      lazyConnect: true,
      enableOfflineQueue: false,
    })

    _redis.on('error', () => {
      _available = false
    })

    _redis.on('connect', () => {
      _available = true
      console.log('[Redis] Connected')
    })

    // Try to connect but don't block
    _redis.connect().catch(() => {
      _available = false
      console.warn('[Redis] Not available — running without cache')
    })
  } catch {
    console.warn('[Redis] Failed to initialize — running without cache')
    return null
  }

  return _available ? _redis : null
}
