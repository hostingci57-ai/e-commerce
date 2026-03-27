import { eq, and } from 'drizzle-orm'
import { tenants, tenantDomains } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const tenantId = Number(getRouterParam(event, 'id'))
  const domainId = Number(getRouterParam(event, 'domainId'))
  if (!tenantId || isNaN(tenantId)) return apiError('Invalid tenant ID', 400)
  if (!domainId || isNaN(domainId)) return apiError('Invalid domain ID', 400)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Verify domain exists and belongs to this tenant
  const existing = await db
    .select()
    .from(tenantDomains)
    .where(and(eq(tenantDomains.id, domainId), eq(tenantDomains.tenantId, tenantId)))
    .limit(1)

  if (!existing[0]) return apiError('Domain not found', 404)

  // Primary domain cannot be deleted
  if (existing[0].isPrimary) {
    return apiError('Cannot delete primary domain. Set another domain as primary first.', 400)
  }

  await db
    .delete(tenantDomains)
    .where(eq(tenantDomains.id, domainId))

  // Invalidate Redis cache for this domain
  const redis = useRedis()
  if (redis) {
    try {
      await redis.del(`tenant:domain:${existing[0].domain}`)
    } catch {
      // Redis unavailable — skip
    }
  }

  return apiSuccess(null, 'Domain deleted successfully')
})
