import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { tenantDomains, tenants } from '../database/schema'

interface TenantInfo {
  id: number
  name: string
  slug: string
  status: boolean | null
  plan: string | null
}

/**
 * Resolve tenant from request Host header
 * 1. Check Redis cache (if available)
 * 2. Fallback to DB lookup via tenant_domains
 * 3. Cache result in Redis (TTL: 5 min)
 */
export async function getTenantFromEvent(event: H3Event): Promise<TenantInfo | null> {
  // Check if already resolved in this request
  if (event.context.tenant) return event.context.tenant as TenantInfo

  const host = getRequestHost(event, { xForwardedHost: true })
  if (!host) return null

  // Strip port
  const domain = host.split(':')[0]

  // 1. Check Redis cache (optional)
  const redis = useRedis()
  const cacheKey = `tenant:domain:${domain}`

  if (redis) {
    try {
      const cached = await redis.get(cacheKey)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (parsed === null) return null
        event.context.tenant = parsed
        return parsed as TenantInfo
      }
    } catch {
      // Redis unavailable — continue to DB
    }
  }

  // 2. DB lookup
  const db = useDB()
  const result = await db
    .select({
      id: tenants.id,
      name: tenants.name,
      slug: tenants.slug,
      status: tenants.status,
      plan: tenants.plan,
    })
    .from(tenantDomains)
    .innerJoin(tenants, eq(tenantDomains.tenantId, tenants.id))
    .where(eq(tenantDomains.domain, domain))
    .limit(1)

  const tenant = result[0] ?? null

  // 3. Cache if Redis available (5 minutes)
  if (redis) {
    try {
      await redis.setex(cacheKey, 300, JSON.stringify(tenant))
    } catch {
      // Redis unavailable — skip cache
    }
  }

  if (tenant) event.context.tenant = tenant
  return tenant
}
